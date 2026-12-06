# Spark 四题

## 本章导学

和 Scala 流式四题是同一批统计，计算改成 RDD。不要在驱动器上 `collect` 之后再用集合方法交差。输入仍是 `students.data` 的 8 列：姓名、学号、班级、性别、生日、手机、住址、成绩。住址形如 `河南省郑州市1号`。本地调试用 `local`，交到集群就换成 `yarn`。

读完要能答出四件事。为什么四题前要 `cache`。计数题为什么是 `map` 成对再 `reduceByKey`，而不是 `groupByKey`。哪一问是窄变换。市名第一名为什么用 `sortBy` 再 `take(1)`，并列时还要多打什么。

阅读按六节走。启动、计数、名单、第一名这四处按「基础 / 为什么 / 核对怎么用 / 一句话」读完。过滤条件与 Scala 版相同，变的是算子落在 RDD 上。例题把四段原代码对着列下标走一遍。章节检测先做再对答案。

## 核心知识

### 同一份八列 RDD 先缓存，再交给四题

**基础。** 本地调试这样启动。`rows` 仍是制表符拆开的 8 列，列数不对的行丢掉。四题都会扫同一份数据，所以 `cache`。

```scala
val sc = new SparkContext("local", "hw", System.getenv("SPARK_HOME"))
sc.setLogLevel("ERROR")
val rows = sc.textFile("input/students.data")
  .map(_.trim.split("\t"))
  .filter(_.length == 8)
rows.cache()
```

下标与 Scala 版一致：0 姓名，1 学号，2 班级，3 性别，4 生日，5 手机，6 住址，7 成绩。交到集群时把 master 从 `local` 换成 `yarn`。Windows 上如果保存结果失败，先按第 8 章设置 `hadoop.home.dir`。

**为什么。** `textFile`、`map`、`filter` 都是 Transformation，只记下「数据从哪来、长什么样」。`cache` 让后面第一个 Action 把这份 8 列留在内存，四题不必各从磁盘再解析一次。不 `cache` 也能出结果，但每一题都会重读文件。

日志设成 `ERROR`，是为了截图里剩下自己的 `println`，而不是一屏调度信息。Windows 本地写结果时要能找到 Hadoop 本机库，所以保存失败先查第 8 章的 `hadoop.home.dir`，而不是先改过滤条件。

**核对怎么用。** 第一个 Action 之前可以 `rows.take(2)`，看性别、手机、住址、成绩是不是下标 3、5、6、7。只有 1 列时，分隔符不是制表符。确认之后再做四题。

**一句话。** `textFile` 拆成 8 列后 `cache`，本地用 `local`，上集群改 `yarn`。

```quiz
这四题在 `rows` 上调用 `cache`，主要是因为什么？
A. 四题都会扫同一份解析好的数据
B. `cache` 会代替 Action，立刻打印人数
C. 把 RDD 变成可以 `groupBy` 的本地 `List`
D. 让成绩列自动变成整数
answer: A
why: 四题共用 `students.data` 拆出的 8 列。`cache` 让这份数据留在内存里给后面的 Action 用，它本身不打印结果。
```

### 人数用配对再 `reduceByKey`，名单是窄变换

**基础。** 每个班的男生人数：滤性别，把班级配上 1，按键相加。

```scala
rows.filter(_(3) == "男")
  .map(x => (x(2), 1))
  .reduceByKey(_ + _)
  .foreach(println)
```

家不是郑州的名单：住址不含「郑州」，拼出姓名和住址。这是窄变换加一个 Action，没有洗牌。

```scala
rows.filter(!_(6).contains("郑州"))
  .map(x => x(0) + "\t" + x(6))
  .foreach(println)
```

手机后四位含 4 的男女人数：先 `takeRight(4)` 再找字符 `4`，然后按性别配 1 再相加。`13688552244` 的后四位仍是 `2244`。

```scala
rows.filter(_(5).takeRight(4).contains("4"))
  .map(x => (x(3), 1))
  .reduceByKey(_ + _)
  .foreach(println)
```

`foreach` 会在各 executor 上打印。人数不多时也可以 `collect` 回驱动器再排序打印，截图更整齐。

**为什么。** RDD 上的计数不要先 `groupByKey` 把一个班的全部记录收到一台机器上。这四题只是计数，`reduceByKey` 先在分区里把 1 加成部分和，再在分区间汇总。`groupByKey` 适合后面真的要名单的那一问，不是这三问里的两个计数。

名单题的 `filter` 和 `map` 都不按键重分区，所以没有洗牌。Action 选 `foreach` 时，打印发生在算出该元素的 executor 上，顺序不一定按班级名。要整齐截图，就在人数不多时 `collect` 回驱动器再排。

只写了 Transformation、没有 Action，程序会结束但没有输出。`cache` 也要等 Action 才真正物化。

**核对怎么用。** 男生人数对着某一班用眼睛数。名单看打出来的住址里没有郑州。后四位先手写 `2244` 这种尾巴，再看性别计数。两个计数题的各组人数之和，应等于过滤后的行数。

**一句话。** 计数是 `(键, 1)` 再 `reduceByKey`；不是郑州的名单是窄变换加 Action。

```quiz
这四题里只做计数时，为什么用 `reduceByKey` 而不是 `groupByKey`？
A. `groupByKey` 会把一个班的全部记录先收到一起，计数并不需要这份名单
B. `reduceByKey` 是 Action，所以可以省略后面的 `foreach`
C. `groupByKey` 不能用在性别列上
D. 名单题必须洗牌，计数题也必须洗牌到同一个分区
answer: A
why: 计数只需要部分和。`reduceByKey` 先在分区内相加。`groupByKey` 把整组记录收在一起，这四题的计数用不上。没有 Action 则仍然没有输出。
```

### 市名第一名是降序后的 `take(1)`，并列要看全部计数

**基础。** 80 分及以上，哪个市最多。成绩 `toInt` 后 `>= 80`。市名取到「市」：`河南省郑州市1号` 得到 `河南省郑州市`。

```scala
def cityOf(loc: String) = loc.substring(0, loc.indexOf("市") + 1)

val cityCount = rows.filter(_(7).toInt >= 80)
  .map(x => (cityOf(x(6)), 1))
  .reduceByKey(_ + _)

val top = cityCount.sortBy(_._2, ascending = false).take(1)
println(top.mkString)
```

`take` 是 Action，会把第一名拉回驱动器。把 `cityCount.collect` 也打出来，并列时看得出来。

**为什么。** `sortBy(_._2, ascending = false)` 按人数降序，`take(1)` 要的是第一名。`take` 发生在排序之后才有意义；它是 Action，所以这条链会提交作业。字符串成绩仍会让 `"9"` 大于 `"80"`，所以先 `toInt`。第 8 列不是整数时，先 `filter` 确认再 `toInt`，否则解析失败发生在 executor 上。

只看 `take(1)` 时，两个市人数相同也只出现一个名字。`collect` 全部市计数，就是为了把并列留在截图里。学生量不大时可以 `collect`；这是计数结果，不是原始学生表。

**核对怎么用。** 把 80 分以上的住址单独打出来，按截好的市名手算次数，看是否和 `top` 一致。再看 `collect` 出来的列表里有没有同次数的第二名。

**一句话。** 市计数用 `reduceByKey`，第一名是降序 `sortBy` 后 `take(1)`，并列靠 `collect` 看见。

```quiz
`cityCount.sortBy(_._2, ascending = false).take(1)` 里，`take` 扮演什么角色？
A. 只是 Transformation，所以可以没有别的 Action
B. Action，把降序后的第一名拉回驱动器
C. 把「市」字从住址里删掉
D. 代替 `toInt` 解析成绩
answer: B
why: `take` 是 Action，会提交作业并把第一名拉回驱动器。并列时还要 `cityCount.collect`，否则只看见一个名字。
```

### 过滤条件不动，变的是集合算子换成 RDD 算子

**基础。** 四题的过滤条件不要改。改的是算子落在哪一层。

- 分组计数：集合用 `groupBy` 再取 `length`，RDD 用 `map` 成对再 `reduceByKey`。
- 看长度：集合用 `.length`，RDD 用 `.count()`。
- 最大的一条：集合 `sortBy` 后取 `head`，RDD 用 `sortBy(_, false)` 再 `take(1)`。

Scala 版可以在驱动器内存里把列表分组。RDD 版若先 `collect` 成数组再用 `groupBy`，统计就没有发生在 RDD 上，和这一份作业的要求不一致。

**为什么。** 集合的 `groupBy` 已经把组收在本机，`length` 是本地列表的长度。RDD 的元素在分区里，个数不是一个现成字段，计数要写成键值上的 `reduceByKey`，或对 RDD 调用 Action `count()`。本地列表有 `head`，是因为数据已经在手里；RDD 要把第一名拿回来，用 Action `take`。

`sortBy` 的第二个参数在 RDD 上写成 `ascending = false`。和集合版 `sortBy(-_._2)` 是同一意图：次数大的在前。

**核对怎么用。** 四题的谓词应能和 Scala 笔记对上：性别男、住址不含郑州、后四位含 `4`、成绩不低于 80。对不上时先改算子层，不要改题意。

**一句话。** 条件与 Scala 版相同；计数、长度、第一名分别换成 `reduceByKey`、`count()`、`take(1)`。

```quiz
和 Scala 集合版对照，RDD 上「最大的一条」对应哪一种写法？
A. `sortBy` 之后取本地列表的 `head`
B. `sortBy(_, false)` 再 `take(1)`
C. `groupByKey` 之后看 `.length`
D. 先 `collect` 再用集合的 `groupBy` 交差
answer: B
why: RDD 没有已经在手边的 `head`。降序后 `take(1)` 把第一名拉回驱动器。四题不要先 `collect` 再做集合运算。
```

## 重点难点

这四题丢分，多半是没有 Action、用了 `groupByKey` 做计数，或成绩列没有先确认是整数。

- 八列与 Scala 版相同。住址形如 `河南省郑州市1号`。不要 `collect` 之后用集合方法交差。
- 启动：`new SparkContext("local", "hw", System.getenv("SPARK_HOME"))`，`setLogLevel("ERROR")`。上集群把 `local` 换成 `yarn`。
- `textFile`、按制表符拆、`length == 8`、`cache`。Windows 保存失败时按第 8 章设置 `hadoop.home.dir`。
- 男生人数、后四位男女人数：`(键, 1)` 再 `reduceByKey(_ + _)`。后四位必须先 `takeRight(4)`。
- 不是郑州：`filter` 加 `map`，窄变换，没有洗牌。输出姓名和住址。
- `foreach` 在 executor 上打印。人数不多时可以 `collect` 再排序，截图更整齐。
- 市名 `substring(0, indexOf("市") + 1)`。降序 `sortBy` 后 `take(1)`。`take` 是 Action。并列看 `cityCount.collect`。
- 对照：`groupBy`+`length` 对应 `reduceByKey`；`.length` 对应 `.count()`；`head` 对应 `take(1)`。
- 易错：只有 Transformation；计数用了 `groupByKey`；第 8 列不是整数就 `toInt`。

## 例题

### 四题在 RDD 上各提交一次动作

**字段。** `input/students.data` 八列，下标 3、5、6、7 仍是性别、手机、住址、成绩。先 `take(2)` 核对，再 `cache`。

**启动。**

```scala
val sc = new SparkContext("local", "hw", System.getenv("SPARK_HOME"))
sc.setLogLevel("ERROR")
val rows = sc.textFile("input/students.data")
  .map(_.trim.split("\t"))
  .filter(_.length == 8)
rows.cache()
```

**每个班的男生人数。** `filter` 性别，`map` 成 `(班级, 1)`，`reduceByKey` 相加，`foreach` 打印。要整齐截图时可 `collect` 后排序。核对：眼睛数某一班的男生。

```scala
rows.filter(_(3) == "男")
  .map(x => (x(2), 1))
  .reduceByKey(_ + _)
  .foreach(println)
```

**家不是郑州的名单。** 窄变换，键没有重分区。输出 `姓名\t住址`。核对：住址里看不到郑州。

```scala
rows.filter(!_(6).contains("郑州"))
  .map(x => x(0) + "\t" + x(6))
  .foreach(println)
```

**手机后四位含 4 的男女人数。** 与 Scala 版相同，先 `takeRight(4)` 再 `contains("4")`，然后按性别 `reduceByKey`。

```scala
rows.filter(_(5).takeRight(4).contains("4"))
  .map(x => (x(3), 1))
  .reduceByKey(_ + _)
  .foreach(println)
```

**80 分及以上哪个市最多。** `cityOf` 与集合版相同。计数后降序 `take(1)`，并 `collect` 全部市计数看并列。成绩列先确认是整数。

```scala
def cityOf(loc: String) = loc.substring(0, loc.indexOf("市") + 1)

val cityCount = rows.filter(_(7).toInt >= 80)
  .map(x => (cityOf(x(6)), 1))
  .reduceByKey(_ + _)

val top = cityCount.sortBy(_._2, ascending = false).take(1)
println(top.mkString)
```

**和 Scala 版对照。** 过滤条件不要改。分组计数换成 `reduceByKey`，长度换成 `count()`，`head` 换成降序后的 `take(1)`。

**易错。**

- 只写了 Transformation，没有 Action，程序结束但没有输出。
- `groupByKey` 把一个班的全部记录收到一台机器上。这四题只是计数，用 `reduceByKey`。
- 成绩列解析失败。先 `filter` 确认第 8 列是整数。

## 章节检测

1. `SparkContext` 在本地调试时 master 写什么？四题为什么对 `rows` 调用 `cache`？Windows 上保存失败先查哪一章的哪一项设置？
2. 男生人数和后四位男女人数的键各是什么？为什么这两问不用 `groupByKey`？没有 Action 时会看到什么？
3. 「家不是郑州」为什么说没有洗牌？`foreach` 的打印发生在哪里？
4. 市名第一名的算子顺序是什么？为什么还要 `cityCount.collect`？和 Scala 版的 `head` 怎么对应？

> 先自己做上面 4 题，做完再往下看对照答案。写出键和 Action 的名字，不要只写「做一次聚合」。

### 对照答案

1. 本地 master 是 `"local"`，应用名 `"hw"`，`SparkContext` 的第三个参数用 `SPARK_HOME`。上集群改成 `yarn`。`cache` 是因为四题都扫同一份 8 列。Windows 保存失败时按第 8 章设置 `hadoop.home.dir`。日志用 `setLogLevel("ERROR")`。
2. 男生人数的键是班级，后四位那问的键是性别，值都是 1，再用 `reduceByKey(_ + _)`。`groupByKey` 会把整组记录收到一台机器上，计数只需要部分和。只有 Transformation 时程序能结束，但没有输出。后四位必须先 `takeRight(4)`。
3. 这问只有 `filter` 和 `map`，不按键重分区，所以是窄变换加 Action。`foreach` 在各 executor 上打印。人数不多时可以 `collect` 回驱动器再排序，截图更整齐。
4. `toInt >= 80`，市名截到「市」，`(市, 1)` 再 `reduceByKey`，`sortBy(_._2, ascending = false).take(1)`。`take` 是 Action。`collect` 是为了看见并列。集合版用 `sortBy` 后的 `head`，RDD 用降序后的 `take(1)`。过滤条件与 Scala 版相同。

## 本章总结

先压成能默写的几条：

- 八列 RDD，`cache` 之后做四题。本地 `local`，集群 `yarn`。保存失败查第 8 章 `hadoop.home.dir`。
- 两个计数：`(班级, 1)` 或 `(性别, 1)`，`reduceByKey`。不要为了计数用 `groupByKey`。
- 不是郑州是窄变换。后四位先 `takeRight(4)`。
- 市名第一名：降序 `sortBy` 再 `take(1)`，并列用 `collect`。
- 没有 Action 就没有输出。不要先 `collect` 再用集合方法交差。

复习时盖住例题，自己说出四题里哪一题没有洗牌，以及 `take` 为什么是 Action。

个人的例子、当场补上的话和自己的易错，记在这一页最下面的「本章档案」里。它只存在这台浏览器里，换浏览器或清掉站点数据就不会还在。要长期留下，再抄进这一章的 Markdown。
