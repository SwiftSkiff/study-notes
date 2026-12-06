# 2022–2023 秋 Spark 期末

## 本章导学

闭卷，120 分钟。原卷不放在这里。按题型和分值复习，做完回到对应章节对。卷面落点对应第 2、4、5、8、11、13、16 章。

读完要能答出四件事。四块分值各是多少。Scala 选择里 `val`、`AnyVal`、列表类型和数组乘法各卡在哪。Spark 选择里宽依赖、运行模式、`show` 和数据源各卡在哪。简答三问和编程三小问各自要写出的区别是什么。

阅读按六节走。卷面、Scala 选择、Spark 选择、简答与编程这四处按「基础 / 为什么 / 考试怎么用 / 一句话」读完。例题只推演编程里 RDD 词频这一问的步骤，用来记住算子顺序。它不是整卷的标准答案，原卷也不在这里。章节检测先做再对答案。

## 核心知识

### 四块分值先分开，选择要填进表里

**基础。** 单选 20 题，每题 2 分，共 40 分。答案要填进表里，不要只圈在题干旁边。填空 20 分，考的是术语和算子名字，空很短。简答 3 题，共 18 分，每题 6 分，要求能说出区别，不是只写一个名词。编程 22 分，三小问是 Scala 词频、RDD 词频落到 HDFS、电影评分统计。

加起来是 40、20、18、22，共 100 分，时间 120 分钟。

**为什么。** 选择的分在答题表上。只圈在题干旁边，表是空的，这 40 分就没有落进去。填空的空很短，写长句会写不进格子，准备时就背术语本身：内存计算、`show`、`collect`、组件名、`cache`、`persist`。简答每题 6 分，只写一个名词拿不到「说出区别」那一部分。编程 22 分是三小问合在一起，Scala 版和 RDD 版都要会起手，电影评分只做两件计数。

**考试怎么用。** 先涂答题表，再写填空里的算子名。简答按「模型是什么、解决什么、和另一个差在哪」写满 6 分。编程先写能跑通的词频链，再处理电影评分的两个计数。做完回到第 2、4、5、8、11、13、16 章对概念，而不是在这里找原题。

**一句话。** 选择 40，填空 20，简答 18，编程 22；选择填表，简答写区别。

```quiz
这张卷的简答一共多少分，每题要求写到什么程度？
A. 18 分，3 题各 6 分，要说出区别
B. 40 分，只圈在题干旁边即可
C. 22 分，三题都是把词频写到 HDFS
D. 20 分，每空写一段程序
answer: A
why: 简答 3 题共 18 分，每题 6 分，要求能说出区别。选择是 20 题共 40 分，答案要填进表里。编程另计 22 分。
```

### Scala 选择看类型、嵌套，以及运算有没有作用到元素

**基础。** 定义变量用 `val`。`let` 不是 Scala 的写法。类型树里 `Long` 属于 `AnyVal`。`List[String]` 不能装字符字面量。类里可以再写类，函数里可以再写函数。

数组整体乘 2 不会自动作用到每个元素，要用 `map` 或 `for` / `yield`。字符串下标从 0 开始，`take(1)` 和 `takeRight(1)` 才是首尾。

**为什么。** `val` 绑定之后名字指向的那个值不再被重新赋值，Scala 用它做默认的定义方式。`Long` 是数值，落在 `AnyVal` 这一支，而不是引用类型那一支。`List[String]` 的元素类型是字符串，字符字面量的类型对不上，装不进去。

`2 * array` 是数组这个对象在做乘法，不是把乘法映射进每个元素。元素级的加倍要 `map(_ * 2)`，或用 `for` / `yield` 生成新的集合。`take(1)` 从左边拿 1 个，`takeRight(1)` 从右边拿 1 个；下标 0 是第一个字符，但首尾题要的是这两个方法，而不是只写一个下标表达式就算把首尾都拿到了。

类和函数都能嵌套，是因为类体和函数体里都可以再定义名字。选择若问「能不能在里面再写一个」，答案是可以。

**考试怎么用。** 看到定义就写 `val`。看到 `Long` 就归到 `AnyVal`。看到 `List[String]` 就拒绝字符元素。看到 `2 * a` 就答它不会逐个元素乘 2。看到首尾就写 `take(1)` 和 `takeRight(1)`。这些点回到第 2、4 章核对。

**一句话。** `val`，`Long` 是 `AnyVal`，`List[String]` 不装字符；数组乘 2 要 `map`，首尾用 `take` 和 `takeRight`。

```quiz
`List[String]` 和 `2 * array` 这两处，哪一种说法成立？
A. 列表可以装入字符字面量，数组乘 2 会作用到每个元素
B. 列表的元素类型是字符串，装不进字符；数组整体乘 2 不会逐个元素乘
C. 两者都会自动变成 `Long`
D. `takeRight(1)` 用来给数组的每个元素乘 2
answer: B
why: `List[String]` 不能装字符字面量。`2 * array` 不是 `map`。元素加倍用 `map` 或 `for` / `yield`。变量定义用 `val`，不用 `let`。
```

### Spark 选择看算法、依赖、模式，以及什么能当表

**基础。** 无监督看 `K-means`。`reduceByKey` 一定是宽依赖，`map` 和 `filter` 不是。Spark SQL 对标的是 Hive。运行模式有 local、YARN、Standalone，没有「互联模式」。

`df.show(10)` 看前 10 行。数据处理单元是 RDD。DStream 上做聚合用 `reduce`。MP4 这种非结构化视频不能直接当 Spark SQL 的表。

**为什么。** `K-means` 按距离把点聚成簇，训练时没有「这是哪一类」的标签，所以归在无监督。`map` 和 `filter` 一个父分区只交给一个子分区，是窄依赖。`reduceByKey` 要按键把不同分区的值汇合，一个父分区会被多个子分区使用，所以是宽依赖。它不能像 `map` 那样只在本分区里做完就结束。

Spark SQL 在 Spark 上提供和 Hive 同类的 SQL 分析，对标的是 Hive，而不是把运行模式再起一个名字。模式就是 local、YARN、Standalone 这三种。「互联模式」不是其中之一。

`show(10)` 只是展示前 10 行，不是把整表收成数组；收成数组用 `collect`。整条处理链的数据单元仍是 RDD，DataFrame 建立在它上面。DStream 的一批内部做聚合，用的是 `reduce` 这一类按批归并。MP4 是视频文件，没有行列可以声明成表，不能直接当 Spark SQL 的数据源。

**考试怎么用。** 无监督写 `K-means`。宽依赖的例子写 `reduceByKey`，窄依赖的例子写 `map` 或 `filter`。模式三个名字写全，并明确没有「互联模式」。展示写 `show(10)`，单元写 RDD，DStream 聚合写 `reduce`，视频写不能直接作表。对应第 5、8、11、13、16 章。

**一句话。** `K-means` 无监督；`reduceByKey` 是宽依赖；模式是 local、YARN、Standalone；`show(10)` 看 10 行，MP4 不能直接作 SQL 表。

```quiz
下面哪一组说法和卷面落点一致？
A. `reduceByKey` 是窄依赖，运行模式里有「互联模式」
B. `reduceByKey` 是宽依赖；模式是 local、YARN、Standalone
C. MP4 可以直接建成 Spark SQL 的表，`show(10)` 会播放视频
D. `map` 一定是宽依赖，`K-means` 是有监督
answer: B
why: `reduceByKey` 一定是宽依赖，`map` 和 `filter` 不是。模式没有「互联模式」。无监督看 `K-means`。MP4 不能直接当 Spark SQL 的表。
```

### 填空背术语，简答写三种模型，编程先把词频链写顺

**基础。** 填空要能写出来的短答案：

- 快是因为基于内存计算。
- 显示 DataFrame 用 `show`，收成数组用 `collect`。
- 四大组件：Spark Core、Spark SQL、Spark Streaming、MLlib。GraphX 可以当作扩展，卷子若问四个，先写这四个。
- 在 Spark 上跑 SQL 的是 Spark SQL。
- 缓存的两个方法是 `cache` 和 `persist`。

简答三问：

1. Core 的数据模型是 RDD，SQL 是 DataFrame / Dataset，Streaming 是 DStream。各用一句话写它解决什么。
2. DataFrame 和 Dataset 都建立在 RDD 上，三者能互转。再写出版本、有没有列名、编译期能不能查字段，至少三点。
3. 窄依赖是父分区最多被一个子分区使用。宽依赖是一个父分区被多个子分区使用，`reduceByKey` 属于这一类。

编程怎么准备：先写纯 Scala，`Array("A B A", ...)` 用 `flatMap(_.split(" "))`、`groupBy` 或 `fold` 数词频。再写 RDD 版：`textFile`、按正则 `[\s+.'$]` 切开、去掉空白、`map` 成对、`reduceByKey`、按次数降序、滤掉次数不大于 2 的、`saveAsTextFile`。电影评分题只做两件：不同 movieID 的个数，以及出现次数最多的 movieID。`sc` 按题目假设已经有了。

**为什么。** 填空的空装不下解释，所以「内存计算」「`show` / `collect`」「四个组件名」「`cache` / `persist`」要能直接写进格子。GraphX 是图处理的扩展；问四个组件时先写 Core、SQL、Streaming、MLlib，避免用 GraphX 顶掉其中一个必写的名字。

简答第 1 问若只写三个缩写，没有「解决什么」，6 分里的区别分就空着。RDD 是分布式集合，DataFrame / Dataset 是带结构的表，DStream 是一串微批。第 2 问的三点至少包括：都建立在 RDD 上并能互转；DataFrame 有列名；Dataset 在编译期能按类型查字段。版本差异是另一点，有余力再写，但不要少于三点。第 3 问把「父分区被几个子分区用」写成定义，再把 `reduceByKey` 放进宽依赖。

编程的 Scala 版和 RDD 版是同一条词频，差别是集合算子换成 `textFile` 到 `saveAsTextFile`。正则 `[\s+.'$]` 用来切开空白和 `.` `'` `$` 这类分隔，切完还要去掉空白词。滤掉次数不大于 2，就是留下次数大于 2 的词。电影评分不要展开成推荐模型，只数不同 movieID 有多少个，以及哪个 movieID 出现次数最多。

**考试怎么用。** 填空按上面五条默写。简答三问各写满一个区别，不把三问合成一句「都是 Spark」。编程在试卷给出的 `sc` 上写 RDD 链，Scala 小问不要依赖 `sc`。做完后用第 8 章对 `reduceByKey`，用第 11 章对 DataFrame，用第 13 章对 DStream。

**一句话。** 填空是内存、`show`、`collect`、四大组件、`cache` 和 `persist`；简答写模型、互转和宽窄依赖；编程写词频链和两个 movieID 计数。

```quiz
卷子若问四个组件，先写哪四个？
A. Spark Core、Spark SQL、Spark Streaming、MLlib
B. 只用 GraphX 填满四个空
C. local、YARN、Standalone、互联模式
D. `show`、`collect`、`cache`、`persist` 这四个方法名
answer: A
why: 四大组件是 Spark Core、Spark SQL、Spark Streaming、MLlib。GraphX 当作扩展；问四个时先写这四个。`cache` 和 `persist` 是缓存的两个方法，单独记。
```

## 重点难点

这一卷丢分，多半是选择没填表、简答只写名词，或把 `2 * array`、`reduceByKey`、运行模式记反。

- 时间 120 分钟。选择 20 题共 40 分，答案填进表里。填空 20。简答 3 题共 18，每题 6 分。编程 22。对应第 2、4、5、8、11、13、16 章。原卷不放在这里。
- 变量用 `val`，不用 `let`。`Long` 属于 `AnyVal`。`List[String]` 不能装字符字面量。类里可以再写类，函数里可以再写函数。
- `2 * array` 不会作用到每个元素，用 `map` 或 `for` / `yield`。字符串下标从 0 开始。`take(1)` 和 `takeRight(1)` 是首尾。
- 无监督是 `K-means`。`reduceByKey` 是宽依赖，`map` 和 `filter` 不是。
- Spark SQL 对标 Hive。模式是 local、YARN、Standalone，没有「互联模式」。
- `df.show(10)` 看前 10 行。数据处理单元是 RDD。DStream 聚合用 `reduce`。MP4 不能直接当 Spark SQL 的表。
- 快是因为基于内存计算。`show` 显示，`collect` 收成数组。四大组件是 Core、SQL、Streaming、MLlib；GraphX 是扩展。缓存是 `cache` 和 `persist`。
- 简答：三种数据模型各解决什么；DataFrame、Dataset、RDD 能互转，并至少写版本、列名、编译期查字段中的三点；窄依赖是父分区最多被一个子分区使用，宽依赖相反，`reduceByKey` 属于宽依赖。
- 编程：Scala 用 `flatMap(_.split(" "))` 加 `groupBy` 或 `fold`。RDD 用 `textFile`、正则 `[\s+.'$]`、去空白、配对、`reduceByKey`、降序、去掉次数不大于 2 的、`saveAsTextFile`。电影评分只做不同 movieID 的个数，以及出现次数最多的 movieID。`sc` 按题目假设已经有了。

## 例题

### RDD 词频：按卷面要求的算子顺序推演一遍

这一问是编程 22 分里的 RDD 词频，用来记住链条。下面用一个很小的输入把步骤走完，不是试卷原题，也不是官方答案。Scala 版和电影评分的要求留在上一节，考试时按那一节的范围写，不要把这一节当成整道编程题的答卷。

**已知。** `sc` 按题目假设已经有了。文本里词和词之间有空白，也可能夹着 `.`、`'`、`$`。要按次数降序，滤掉次数不大于 2 的词，结果用 `saveAsTextFile` 落到 HDFS 上的一个新目录。

**分析。** 词频是「切开、丢掉空词、每个词配 1、按词相加」。相加要用 `reduceByKey`，这一步是宽依赖。次数不大于 2 的词在聚合之后才能滤，因为滤的是次数，不是原始行。降序是为了次数高的排在前面。`saveAsTextFile` 是把结果写出去的那一步。

**公式或写法。** 顺序固定为：`textFile`，按正则 `[\s+.'$]` 切开，去掉空白，`map` 成 `(词, 1)`，`reduceByKey` 相加，按次数降序，留下次数大于 2 的，`saveAsTextFile`。

```scala
sc.textFile(path)
  .flatMap(_.split("[\\s+.'$]"))
  .filter(_.nonEmpty)
  .map((_, 1))
  .reduceByKey(_ + _)
  .filter(_._2 > 2)
  .sortBy(_._2, ascending = false)
  .saveAsTextFile(out)
```

Scala 那一问不走 `sc`。`Array("A B A", ...)` 用 `flatMap(_.split(" "))`，再用 `groupBy` 或 `fold` 数词频。

**代入。** 用两行小文本看次数从哪来，不代表试卷数据。

- `"A B A"` 切开得到 `A`、`B`、`A`。
- `"A C"` 切开得到 `A`、`C`。
- 配 1 再相加：`A` 是 3，`B` 是 1，`C` 是 1。
- 滤掉次数不大于 2 的之后，剩下 `A -> 3`。
- 降序在这个结果里只有一行，写到 `saveAsTextFile` 的目录里。

电影评分不走这条正则。它只做两件：不同 movieID 的个数，以及出现次数最多的 movieID。个数用去重后的计数，最多次数用按 movieID 计数后再取最大。

**结果。** 小例子里落到 HDFS 的是次数大于 2 的 `(A, 3)`。试卷上的文本不同，留下的词也不同。要记住的是顺序：切开、去空白、配对、`reduceByKey`、降序、滤次数、保存。

**易错。**

- 先滤「次数不大于 2」，但此时还没有次数，滤掉的是空词或短词。
- 用 `map` 就算完词频。按键汇总要 `reduceByKey`，它是宽依赖。
- `2 * array` 那种写法出现在 Scala 选择里，不能拿来给词数组的每个元素加倍；加倍用 `map`。
- 电影评分写成训练一个模型。题目只问不同 movieID 有多少个，以及哪个 movieID 出现得最多。

## 章节检测

1. 选择、填空、简答、编程各多少分？选择的答案写在哪里？简答每题要写出什么？
2. 变量为什么写 `val`？`Long` 在类型树的哪一支？`List[String]` 能不能装字符？`2 * a` 和 `a.map(_ * 2)` 差在哪里？首尾用哪两个方法？
3. `reduceByKey` 为什么不能和 `map` 一样只在分区内做完？运行模式有哪三个名字？`show(10)`、数据处理单元、DStream 聚合、MP4 各怎么答？
4. 四大组件怎么写？`cache` 和 `persist` 是什么？RDD 词频的算子顺序是什么？电影评分只做哪两件？

> 先自己做上面 4 题，做完再往下看对照答案。编程题写出算子顺序即可，不要把例题里的小文本当成试卷数据。

### 对照答案

1. 选择 20 题共 40 分，答案填进表里，不要只圈在题干旁边。填空 20 分。简答 3 题共 18 分，每题 6 分，要说出区别。编程 22 分，包含 Scala 词频、RDD 词频落到 HDFS、电影评分统计。闭卷 120 分钟。对应第 2、4、5、8、11、13、16 章。
2. 定义用 `val`，`let` 不是 Scala 的写法。`Long` 属于 `AnyVal`。`List[String]` 不能装字符字面量。类里可以再写类，函数里可以再写函数。`2 * a` 不会作用到每个元素，`a.map(_ * 2)` 或 `for` / `yield` 才会。字符串下标从 0 开始，`take(1)` 和 `takeRight(1)` 才是首尾。
3. `map` 和 `filter` 是窄依赖，父分区最多被一个子分区使用。`reduceByKey` 按键把不同分区的值汇合，一个父分区被多个子分区使用，所以是宽依赖，不能只在本分区做完。模式是 local、YARN、Standalone，没有「互联模式」。`df.show(10)` 看前 10 行，收成数组用 `collect`。数据处理单元是 RDD。DStream 上聚合用 `reduce`。MP4 不能直接当 Spark SQL 的表。无监督写 `K-means`。Spark SQL 对标 Hive。快是因为基于内存计算。
4. 四个组件是 Spark Core、Spark SQL、Spark Streaming、MLlib。GraphX 是扩展，问四个时先写这四个。在 Spark 上跑 SQL 的是 Spark SQL。缓存的两个方法是 `cache` 和 `persist`。简答还要写清三种模型能互转，并至少涉及版本、有没有列名、编译期能不能查字段。RDD 词频顺序是 `textFile`、正则 `[\s+.'$]` 切开、去掉空白、`map` 成对、`reduceByKey`、按次数降序、滤掉次数不大于 2 的、`saveAsTextFile`。电影评分只数不同 movieID 的个数，以及出现次数最多的 movieID。`sc` 按题目假设已经有了。

## 本章总结

先压成能默写的几条：

- 40、20、18、22。选择填表。简答写区别。编程是词频两次加电影评分两个计数。
- `val`，`Long` 属于 `AnyVal`，`List[String]` 不装字符，数组乘 2 要 `map`，首尾是 `take` 和 `takeRight`。
- `K-means` 无监督。`reduceByKey` 宽依赖。模式 local、YARN、Standalone。`show(10)`。单元是 RDD。DStream 用 `reduce`。MP4 不能直接作表。
- 内存计算。四大组件加 GraphX 扩展。`cache` 和 `persist`。父分区被几个子分区用，决定窄还是宽。
- RDD 词频：切开、去空白、配对、`reduceByKey`、降序、滤掉次数不大于 2、`saveAsTextFile`。

复习时盖住例题，自己把 RDD 词频的算子按顺序写出来，并说出哪一步是宽依赖。然后不看笔记，写出四大组件和它们的数据模型。

个人的例子、当场补上的话和自己的易错，记在这一页最下面的「本章档案」里。它只存在这台浏览器里，换浏览器或清掉站点数据就不会还在。要长期留下，再抄进这一章的 Markdown。
