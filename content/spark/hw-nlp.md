# 数据分析实验

运行截图用 Train 集，也就是问答语料里用于训练的那一份 JSON，一行一条回答。字段和第 6 章一样：`qid`、`title`、`desc`、`topic`、`star`、`content`、`answer_id`、`answerer_tags`。`star` 是这条回答的点赞数。正面词、负面词用老师仓库的 `input/dict/正面词.dict` 和 `input/dict/负面词.dict`。

先把行解析成对象，标题、topic、标签为空的要单独看，不要让空指针打断整条链。

## 标题的平均长度

同一个问题会有多条回答，标题会重复出现。平均长度若按“问题”算，先按 `qid` 去重再量标题；若按“行”算，重复标题会被多次计入。题目说的是问题标题，按 `qid` 去重更说得通。长度用 `title.length`，汉字在 Scala 里一个字就是 1。

```scala
val titles = data.map(x => (x.qid, x.title)).groupBy(_._1).map(_._2.head._2)
val avg = titles.map(_.length).sum.toDouble / titles.size
```

核对：抽 10 个标题，手算平均，和程序差不应超过四舍五入。

## topic 里最热的词

`topic` 可能是一整段，里面有空格或标点。先按非汉字切开，只留长度大于 1 的词，再计数。若 topic 本身就是一个短标签，就不要再切碎，直接按整段计数。先 `take(5)` 打印原始 topic，再决定切不切。

```scala
val hot = data.flatMap(_.topic.split("\\s+"))
  .filter(_.length > 1)
  .groupBy(identity)
  .map { case (w, xs) => (w, xs.length) }
  .toList
  .sortBy(-_._2)
hot.take(10).foreach(println)
```

“最热”是计数最大的那个。把前 10 个一起留下，防止并列。

## 标题多长时，回答的点赞最多

题目要求按难度 3 来做，并且说明回答数量指的是各条回答的点赞，不是回答条数。做法是：标题长度作为键，把该长度下所有回答的 `star` 加起来，看哪个长度的点赞和最大。也可以看平均点赞，两种都写清楚你选的是和还是平均。

```scala
val byLen = data
  .map(x => (x.title.length, x.star))
  .groupBy(_._1)
  .map { case (len, xs) => (len, xs.map(_._2).sum, xs.length) }
  .toList
  .sortBy(-_._2)
println(byLen.head)
```

三元组是长度、点赞和、回答条数。只报长度，不报点赞和，截图里对不上。

## 标签分词和正负面

标签按空格切开。每个标签去正文或去标签词本身里对词典：出现在正面词典记 +1，负面词典记 -1。题目问的是“哪些分词让用户更正面 / 更负面”，所以键是标签词，值是这些用户回答的情感分之和。

```scala
val pos = Source.fromFile("input/dict/正面词.dict", "UTF-8").getLines().toSet
val neg = Source.fromFile("input/dict/负面词.dict", "UTF-8").getLines().toSet

def sentiment(text: String) =
  text.split("\\s+").map(w => if (pos.contains(w)) 1 else if (neg.contains(w)) -1 else 0).sum

val tagScore = data.flatMap { x =>
  val s = sentiment(Option(x.content).getOrElse(""))
  Option(x.answerer_tags).getOrElse("").split(" ").filter(_.nonEmpty).map(tag => (tag, s))
}.groupBy(_._1)
  .map { case (tag, xs) => (tag, xs.map(_._2).sum) }
  .toList

println(tagScore.sortBy(-_._2).take(10))
println(tagScore.sortBy(_._2).take(10))
```

若课程要求标签本身再做中文分词，把 `split(" ")` 换成第 6 章的 `BaseAnalysis`。词典路径以你运行时的工作目录为准。

## 自己加的一题

可以统计：点赞超过 10 的回答里，标题最长的 5 个问题。它能复用上面的解析，又和第 3 题的“点赞”不是同一个聚合。

## 易错

- 用测试集小文件截图，题目要求的是 Train。
- 把 `star` 当成回答条数，第 3 题的峰值会落在回答很多但点赞不高的标题长度上。
- 情感分没有按标签摊开，最后得到的是“整串标签”而不是分词。
