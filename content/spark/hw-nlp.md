# 数据分析实验

## 本章导学

这一份实验跑的是问答语料。运行截图用 Train 集，也就是用于训练的那一份 JSON，一行一条回答。字段和第 6 章一样：`qid`、`title`、`desc`、`topic`、`star`、`content`、`answer_id`、`answerer_tags`。`star` 是这条回答的点赞数。正面词、负面词用老师仓库的 `input/dict/正面词.dict` 和 `input/dict/负面词.dict`。

读完要能答出四件事。标题平均长度为什么先按 `qid` 去重。topic 什么时候要切开、什么时候整段计数。标题长度配上的是点赞和还是回答条数。标签分词之后，情感分是按标签摊开求和的。

阅读按六节走。语料、标题长度、热词与点赞、标签情感这四处按「基础 / 为什么 / 核对怎么用 / 一句话」读完。空标题、空 topic、空标签要单独看，不要让空指针打断整条链。例题按字段把四问走一遍。章节检测先做再对答案。

## 核心知识

### Train 集一行一条回答，空字段先挡住

**基础。** 截图用 Train，不用测试集小文件。一行是一条回答，同一个 `qid` 可以有多条。八个字段里，这一份实验主要碰到 `qid`、`title`、`topic`、`star`、`content`、`answerer_tags`。`desc` 和 `answer_id` 仍是记录的一部分，解析时不要弄丢，只是这四问的聚合键不落在这两列上。

标题、topic、标签为空的行要单独看。后面读 `content` 和 `answerer_tags` 时用 `Option(...).getOrElse("")`，空值变成空串，整条链才不会被空指针打断。

**为什么。** 测试集往往更短，平均长度、热词和点赞峰值都会变，截图对不上题目要求的 Train。一条问题多条回答时，标题会重复出现，所以「问题标题」和「行」不是同一个计数单位。空字段若直接点进去，一次空指针会让后面的分组全部没有结果，看起来像算法错了。

**核对怎么用。** 先确认打开的文件名是 Train。再 `take` 几行，看 `qid` 是否重复、`star` 是不是非负整数、标签是不是用空格分开。空标题和空标签记下来，后面的平均数和情感分才知道分母里有没有它们。

**一句话。** 截图用 Train；一行一条回答；空的标题、topic、标签先变成可处理的空串，再进入聚合。

```quiz
这一份实验的运行截图应该用哪一份语料？
A. 测试集小文件，因为跑得快
B. Train 集，一行一条回答的那份 JSON
C. 只含标题、不含回答的问题表
D. 正面词词典本身
answer: B
why: 题目要求的是问答语料里用于训练的 Train。用测试集小文件截图，平均长度和热词都会对不上。
```

### 问题标题先按 `qid` 去重，再量长度

**基础。** 题目说的是问题标题。同一个问题会有多条回答，标题会重复出现。平均长度若按「问题」算，先按 `qid` 去重再量标题；若按「行」算，重复标题会被多次计入。按 `qid` 去重更说得通。长度用 `title.length`，汉字在 Scala 里一个字就是 1。

```scala
val titles = data.map(x => (x.qid, x.title)).groupBy(_._1).map(_._2.head._2)
val avg = titles.map(_.length).sum.toDouble / titles.size
```

**为什么。** `groupBy(_._1)` 把同一 `qid` 的多行收成一组，`head` 只取一次标题。不去重时，回答多的问题会把标题长度加权，平均数偏向那些热问题，而不是问题集合本身。`sum.toDouble` 让除法是浮点。汉字在 Scala 的 `String` 里一个字的 `length` 是 1，不要按字节再除。

**核对怎么用。** 抽 10 个标题，手算平均，和程序差不应超过四舍五入。抽的时候按问题抽，不要把同一 `qid` 的重复标题算两次，除非你在说明里写明这次按行平均。

**一句话。** 问题标题的平均长度是「按 `qid` 留一个标题，再把 `length` 求平均」。

```quiz
按「问题」计算标题平均长度时，重复标题要怎么处理？
A. 先按 `qid` 去重，每个问题只量一次标题
B. 每条回答都把同一标题再加一次
C. 用 `star` 当标题长度
D. 只保留长度大于 1 的汉字
answer: A
why: 同一问题有多条回答时标题会重复。题目说的是问题标题，按 `qid` 去重再求 `title.length` 的平均。
```

### topic 先看原始样子，点赞按标题长度汇总的是 `star`

**基础。** topic 里最热的词：`topic` 可能是一整段，里面有空格或标点。先按非汉字切开，只留长度大于 1 的词，再计数。若 topic 本身就是一个短标签，就不要再切碎，直接按整段计数。先 `take(5)` 打印原始 topic，再决定切不切。

```scala
val hot = data.flatMap(_.topic.split("\\s+"))
  .filter(_.length > 1)
  .groupBy(identity)
  .map { case (w, xs) => (w, xs.length) }
  .toList
  .sortBy(-_._2)
hot.take(10).foreach(println)
```

「最热」是计数最大的那个。把前 10 个一起留下，防止并列。

标题多长时，回答的点赞最多：题目要求按难度 3 来做，并且说明回答数量指的是各条回答的点赞，不是回答条数。做法是标题长度作为键，把该长度下所有回答的 `star` 加起来，看哪个长度的点赞和最大。也可以看平均点赞，两种都写清楚你选的是和还是平均。

```scala
val byLen = data
  .map(x => (x.title.length, x.star))
  .groupBy(_._1)
  .map { case (len, xs) => (len, xs.map(_._2).sum, xs.length) }
  .toList
  .sortBy(-_._2)
println(byLen.head)
```

三元组是长度、点赞和、回答条数。

**为什么。** `flatMap` 把一段 topic 拆成多个词再铺平。短标签若再按空格切，可能切出空串或单字，`length > 1` 就是为了丢掉这些碎片；但标签本身不该切时，这一刀会把热门标签拆没。所以先看 5 条原始 topic。

点赞题的键是标题长度，值先是 `star`。`sortBy(-_._2)` 用的是点赞和。若把 `star` 当成回答条数，或按 `xs.length` 排序，峰值会落在回答很多但点赞不高的标题长度上。三元组里同时留下条数，是为了你改成平均时有分母：点赞和除以条数。只报长度、不报点赞和，截图里对不上。

**核对怎么用。** 热词看前 10，第一名应是计数最大的；并列时不要只写一个词。点赞题在说明里写明「按点赞和」或「按平均点赞」，并让 `head` 旁边带上那个和或平均数。

**一句话。** 热词是切开后的计数前 10；点赞题的键是标题长度，默认比较的是该长度下 `star` 之和。

```quiz
「标题多长时回答的点赞最多」里，和标题长度加在一起的是什么？
A. 该长度下各条回答的 `star` 之和
B. 该长度下的回答条数
C. topic 被切开后的词数
D. `qid` 去重后的问题个数
answer: A
why: 题目说的回答数量指各条回答的点赞，不是回答条数。三元组是长度、点赞和、回答条数，排序键是点赞和。
```

### 标签摊开之后，情感分按标签词求和

**基础。** 标签按空格切开。每个标签去正文或去标签词本身里对词典：出现在正面词典记 +1，负面词典记 -1。题目问的是「哪些分词让用户更正面 / 更负面」，所以键是标签词，值是这些用户回答的情感分之和。词典路径以运行时的工作目录为准。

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

这段写法是：情感分先在正文上按空白对词典求和，再把这一个分数赋给该回答的每一个标签。若课程要求对标签词本身对词典，就把 `sentiment` 的输入从正文换成标签词。若课程要求标签本身再做中文分词，把 `split(" ")` 换成第 6 章的 `BaseAnalysis`。正面看降序前 10，负面看升序前 10。

自己可以加的一题：点赞超过 10 的回答里，标题最长的 5 个问题。它能复用上面的解析，又和第 3 题的「点赞」不是同一个聚合。

**为什么。** 情感分没有按标签摊开时，键是整串 `answerer_tags`，得到的是「一串标签」而不是分词。`flatMap` 让每个标签各拿一份这条回答的分数，再 `groupBy` 标签求和。同一条回答有多个标签时，这条回答的情感分会进入多个标签的和，这是「哪些标签出现在更正面的回答里」，不是把分数只记给其中一个标签。

`toSet` 让词典判断是包含，而不是每次线性扫描词表。空标签用 `filter(_.nonEmpty)` 丢掉。

**核对怎么用。** 抽一条同时有正负词的正文，手算 `sentiment`。再看它的两个标签是否都加上了同一个分数。降序前 10 应是更正面的标签，升序前 10 是更负面的。路径打不开时，先看工作目录是不是仓库根，而不是先改打分规则。

**一句话。** 标签按空白拆开，每条回答的情感分摊到各个标签上再求和；更细的中文分词用第 6 章的 `BaseAnalysis`。

```quiz
情感分如果没有按标签 `flatMap` 摊开，最后的键会是什么？
A. 单个标签词
B. 整串 `answerer_tags`
C. 标题长度
D. `qid`
answer: B
why: 不摊开时，一条回答的整串标签还连在一起。题目要的是分词，键应是切开后的标签，值是这些回答的情感分之和。
```

## 重点难点

这一份实验丢分，多半是用错数据集，或把点赞、条数、整串标签混成同一个聚合。

- 截图用 Train。一行一条回答。字段：`qid`、`title`、`desc`、`topic`、`star`、`content`、`answer_id`、`answerer_tags`。`star` 是点赞数。
- 词典：`input/dict/正面词.dict`、`input/dict/负面词.dict`，路径相对工作目录。空标题、空 topic、空标签不要打成空指针。
- 标题平均长度按问题算：`qid` 去重后 `title.length`。汉字一个字长度是 1。抽 10 个标题手算，差不超过四舍五入。
- topic：先 `take(5)` 看原始样子。整段有空白就切开，只留长度大于 1 的词；本身是短标签就整段计数。前 10 留下，防并列。
- 点赞题按难度 3。键是标题长度，比较点赞和或平均点赞，说明里写清楚。三元组是长度、点赞和、回答条数。
- 标签按空格切开。正面 +1，负面 -1。示例代码把正文情感分赋给每个标签再求和。中文分词换 `BaseAnalysis`。降序、升序各取 10。
- 加选题：点赞超过 10 的回答里，标题最长的 5 个问题。它和第 3 题不是同一个聚合。
- 易错：用测试集截图；把 `star` 当成回答条数；情感分没有按标签摊开。

## 例题

### 四问都从解析后的回答走

**字段。** Train 的一行是一条回答。`qid` 标识问题，`title` 是问题标题，`topic` 是话题，`star` 是这条回答的点赞，`content` 是正文，`answerer_tags` 是回答者标签。`desc`、`answer_id` 保留在记录里。空的标题、topic、标签单独看；正文和标签用 `Option` 收成空串。

**标题的平均长度。** 算子是 `map` 成 `(qid, title)`，按 `qid` 分组，每组取一次标题，再对 `length` 求平均。核对：抽 10 个问题的标题手算，和程序差不超过四舍五入。

```scala
val titles = data.map(x => (x.qid, x.title)).groupBy(_._1).map(_._2.head._2)
val avg = titles.map(_.length).sum.toDouble / titles.size
```

**topic 里最热的词。** 先 `take(5)` 打印原始 topic。需要切开时用 `flatMap`、`split("\\s+")`、`length > 1`、`groupBy` 计数、按次数降序，留下前 10。短标签就不要切，直接按整段计数。最热是计数最大的那个。

```scala
val hot = data.flatMap(_.topic.split("\\s+"))
  .filter(_.length > 1)
  .groupBy(identity)
  .map { case (w, xs) => (w, xs.length) }
  .toList
  .sortBy(-_._2)
hot.take(10).foreach(println)
```

**标题多长时点赞最多。** 键是 `title.length`，值是 `star`。分组后得到长度、点赞和、回答条数，按点赞和降序。若改成平均，用点赞和除以条数，并在说明里写明。只报长度、不报点赞和，截图对不上。不要把 `star` 当成条数。

```scala
val byLen = data
  .map(x => (x.title.length, x.star))
  .groupBy(_._1)
  .map { case (len, xs) => (len, xs.map(_._2).sum, xs.length) }
  .toList
  .sortBy(-_._2)
println(byLen.head)
```

**标签分词和正负面。** 词典读成 `Set`。`sentiment` 按空白切词，正面 +1，负面 -1，其余 0，再求和。下面这段把正文的情感分赋给每个非空标签，按标签把分数加起来。降序前 10 更正面，升序前 10 更负面。要对标签词本身打分时，改 `sentiment` 的输入；要中文分词时，把 `split(" ")` 换成第 6 章的 `BaseAnalysis`。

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

**加选。** 点赞超过 10 的回答里，标题最长的 5 个问题。先按 `star` 过滤，再按标题长度取前 5，不要和「某个长度的点赞和最大」写成同一问。

**易错。**

- 用测试集小文件截图，题目要求的是 Train。
- 把 `star` 当成回答条数，第 3 题的峰值会落在回答很多但点赞不高的标题长度上。
- 情感分没有按标签摊开，最后得到的是整串标签而不是分词。

## 章节检测

1. Train 一行代表什么？八个字段里，`star` 是什么？截图为什么不用测试集小文件？
2. 按问题算标题平均长度时，为什么先按 `qid` 去重？汉字的 `length` 怎么计？
3. topic 在什么情况下切开、什么情况下整段计数？点赞题的三元组三个位置各是什么？
4. 标签情感的键和值各是什么？不 `flatMap` 会得到什么？中文分词换哪一个分析器？

> 先自己做上面 4 题，做完再往下看对照答案。点赞题要写明你比的是和还是平均。

### 对照答案

1. Train 一行是一条回答。字段是 `qid`、`title`、`desc`、`topic`、`star`、`content`、`answer_id`、`answerer_tags`。`star` 是这条回答的点赞数。测试集更短，平均长度、热词和点赞峰值都会变，题目要的是 Train。
2. 同一问题有多条回答，标题会重复。按问题算就按 `qid` 分组后只留一次标题，再对 `title.length` 求平均。汉字在 Scala 里一个字长度是 1。抽 10 个标题手算，差不应超过四舍五入。
3. 先 `take(5)` 看原始 topic。整段里有空格或标点就按非汉字或空白切开，只留长度大于 1 的词；本身是短标签就整段计数。前 10 留下防并列。点赞题三元组是标题长度、`star` 之和、回答条数。题目按难度 3，比的是点赞，不是条数；改成平均时要写清楚。
4. 键是切开后的标签词，值是相关回答的情感分之和。正面词典 +1，负面词典 -1。示例把正文情感分赋给每个标签。不摊开时键是整串标签。中文分词把 `split(" ")` 换成第 6 章的 `BaseAnalysis`。词典路径是 `input/dict/正面词.dict` 和 `input/dict/负面词.dict`。

## 本章总结

先压成能默写的几条：

- Train，一行一条回答。`star` 是点赞。空字段先挡住。词典在 `input/dict/` 下两份 `.dict`。
- 标题平均长度：按 `qid` 去重，`length` 求平均。汉字一字为 1。
- 热词先看 5 条原始 topic，再决定切不切。前 10 防并列。
- 点赞题的键是标题长度，值是 `star` 之和（或写明的平均数），三元组还留着回答条数。
- 标签摊开后求和。降序前 10 更正面，升序前 10 更负面。中文分词用 `BaseAnalysis`。
- 加选是点赞超过 10 且标题最长的 5 个问题。

复习时盖住例题，自己说出四问的键分别是 `qid`、topic 词、标题长度、标签词。然后说明 `star` 为什么不是回答条数。

个人的例子、当场补上的话和自己的易错，记在这一页最下面的「本章档案」里。它只存在这台浏览器里，换浏览器或清掉站点数据就不会还在。要长期留下，再抄进这一章的 Markdown。
