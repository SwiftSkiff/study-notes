# Spark Streaming 四题

## 本章导学

还是那四题：每班男生人数、家不是郑州的名单、手机后四位含 4 的男女人数、80 分及以上哪个市最多。限制是只能用 Spark Streaming。一行学生从 socket 进来，字段顺序不变，仍是姓名、学号、班级、性别、生日、手机、住址、成绩。住址形如 `河南省郑州市1号`。

先把数据源跑起来，再开 Streaming。批次间隔用 3 秒或 5 秒。太短时截图里一批只有零星几行。`local[2]` 不能省。

读完要能答出四件事。无状态 `print` 打的是这一批还是从启动到现在的总和。窗口该换哪一个算子。为什么第一名要放进 `foreachRDD`。交截图时要圈出什么。

阅读按六节走。批次、窗口、打印、和前两份作业的差别这四处按「基础 / 为什么 / 核对怎么用 / 一句话」读完。四段原代码留在例题里。章节检测先做再对答案。

## 核心知识

### 一行一个批次元素，间隔和 `local[2]` 先定下来

**基础。** `StreamingContext` 包着已经有的 `SparkContext`，批次间隔例如 `Seconds(5)`，也可以用 3 秒。数据从 `localhost` 的 `7777` 用 `socketTextStream` 进来，存储级别 `StorageLevel.MEMORY_ONLY`。行按制表符拆开，留下 8 列。

```scala
val ssc = new StreamingContext(sc, Seconds(5))
val lines = ssc.socketTextStream("localhost", 7777, StorageLevel.MEMORY_ONLY)
val rows = lines.map(_.split("\t")).filter(_.length == 8)
```

接收器要占一个线程，计算还要线程，所以本地至少 `local[2]`。生成器和 Streaming 的端口必须同是 `7777`。一边 `7777`、一边 `9999` 时，批次会一直是空的。

**为什么。** DStream 表示一串 RDD，每个 RDD 是一个批次里到达的行。间隔太短，生成器来不及把足够多的行送进同一批，截图里的人数就只是零星几行的人数。间隔只决定「这一刀切多长」，不自动把各批加总。

先启动生成器再 `ssc.start()`，否则开头若干批是空的。空批本身是合法批次，后面取第一名时要单独判断。

**核对怎么用。** 看应用的 master 是不是 `local[2]`，端口是不是 `7777`，间隔是 3 秒还是 5 秒。日志里应能看到按这个间隔重复出现的批次，而不是只算一次就退出。

**一句话。** `socketTextStream` 收 8 列，间隔 3 秒或 5 秒，本地用 `local[2]`，端口与生成器一致。

```quiz
本地跑这个 Streaming 作业时，为什么 master 要写成 `local[2]`？
A. 接收和计算至少要两个线程
B. 两个线程会把每个批次自动加成全局总和
C. 这样才能把 DStream 上的 `take` 编译过去
D. 端口必须改成 `9999`
answer: A
why: 接收器占一个线程，计算还要线程。`local[2]` 不能省。端口仍要和生成器一致，笔记里的例子是 `7777`。
```

### 不写窗口时，打印的是这一批，不是从启动到现在

**基础。** 下面四题的写法都是无状态的：打印出来的是这个批次里的统计，不是从程序启动到现在的总和。作业若没有要求累计，就把批次间隔设长一点，让生成器在一个批次里送完整份文件，截图就是全量。

若老师要求窗口内累计，把 `reduceByKey` 换成 `reduceByKeyAndWindow`，窗口长度盖住发送时间。名单题没有键可加，窗口版用 `window` 把多批合成一个 RDD，再在 `transform` 里过滤。

**为什么。** 无状态的 `reduceByKey` 只看当前这一个 RDD。下一批重新从 0 计数。把截图里的「郑州市 3 人」说成全局 3 人，是把批次结果当成了累计结果。窗口把最近若干批合成一个更大的范围，`reduceByKeyAndWindow` 在这个范围上做按键相加。窗口长度要盖住文件发送所花的时间，否则全量文件仍被切在窗口外面。

名单不能 `reduceByKey`，因为没有可相加的值。`window` 先得到一段时间内的行，`transform` 里再写和批处理相同的 `filter`。

**核对怎么用。** 说明里写上批次间隔。若是无状态，圈出的那一批应包含你期望的全部行。若是窗口，写出窗口长度，并确认它长于发送整份文件的时间。

**一句话。** 无状态结果只属于当前批次；要累计就 `reduceByKeyAndWindow`，名单用 `window` 再 `transform`。

```quiz
没有开窗口时，「郑州市 3 人」表示什么？
A. 从程序启动到现在的全局人数
B. 当前这个批次里的人数
C. 窗口长度默认是 1 分钟时的累计
D. 驱动器上 `collect` 之后的 Scala 集合长度
answer: B
why: 无状态的 `reduceByKey` 只统计这一批。要累计就把算子换成 `reduceByKeyAndWindow`，并让窗口盖住发送时间。
```

### 计数可以 `print`，第一名要进 `foreachRDD`

**基础。** 每班男生人数：

```scala
rows.filter(_(3) == "男")
  .map(x => (x(2), 1))
  .reduceByKey(_ + _)
  .print()
```

家不是郑州的名单：

```scala
rows.filter(!_(6).contains("郑州"))
  .map(x => x(0) + " " + x(6))
  .print()
```

`print` 默认只打前 10 条。名单长时改用 `foreachRDD(_.collect().foreach(println))`，确认数据量不大再 `collect`。

后四位含 4 的男女人数：

```scala
rows.filter(_(5).takeRight(4).contains("4"))
  .map(x => (x(3), 1))
  .reduceByKey(_ + _)
  .print()
```

80 分及以上哪个市最多：DStream 上不好直接 `take(1)`。放进 `foreachRDD`，在那个 RDD 里排序再取第一名。空批次要跳过。

```scala
def cityOf(loc: String) = loc.substring(0, loc.indexOf("市") + 1)

rows.filter(_(7).toInt >= 80)
  .map(x => (cityOf(x(6)), 1))
  .reduceByKey(_ + _)
  .foreachRDD { rdd =>
    if (!rdd.isEmpty()) {
      val top = rdd.sortBy(_._2, ascending = false).take(1)
      println(top.mkString)
    }
  }

ssc.start()
ssc.awaitTermination()
```

**为什么。** DStream 的算子作用在每一批上，能写的是流上的 Transformation 和少数输出操作。`sortBy(...).take` 是 RDD 的写法，直接挂在 DStream 上编译失败。`foreachRDD` 把这一批的 RDD 交给你，里面才能降序再 `take(1)`。

生成器还没连上时，每个批次都是空的。不判断 `isEmpty`，会在 `take` 处看到空 RDD 的正常返回，容易当成程序坏了。空 RDD 的 `take` 返回空数组，不是异常。

`print` 为了防止一个批次刷满屏幕，默认 10 条。名单要全量截图时，在确认行数不大之后，于 `foreachRDD` 里 `collect`。`ssc.start()` 之后才开始收批次，`awaitTermination` 让驱动器停在那里等数据。

过滤条件和列下标与前两份作业相同：性别 `_(3)`，住址 `_(6)` 不含「郑州」，手机 `_(5).takeRight(4)`，成绩 `_(7).toInt >= 80`。市名仍截到「市」，`河南省郑州市1号` 得到 `河南省郑州市`。

**核对怎么用。** 计数题看 `print` 的键是班级或性别。名单若被截断，改 `foreachRDD` 后再数一遍是不是所有外地住址。第一名只在非空批次里出现；空批跳过是预期行为。

**一句话。** 计数用 `print`，名单长就 `foreachRDD` 里 `collect`，市名第一名在非空 RDD 上 `sortBy` 再 `take(1)`。

```quiz
为什么市名第一名要写在 `foreachRDD` 里面？
A. DStream 上不能直接调用 RDD 才有的 `sortBy(...).take`
B. `print` 会把全部城市都藏起来
C. `foreachRDD` 会自动打开 10 分钟窗口
D. 空批次必须在这里抛异常，程序才算启动成功
answer: A
why: `sortBy` 和 `take` 属于 RDD。放进 `foreachRDD` 后，先判断 `isEmpty`，再降序取第一名。空 RDD 的 `take` 会正常返回空结果。
```

### 和前两份作业相比，变的是「每隔几秒一个作业」

**基础。** 过滤条件和列下标完全一样。Scala 版的结果在驱动器内存里一次算完。Spark 版是一个 Job。Streaming 版是每隔几秒一个 Job，所以截图里会重复出现表头。交的时候圈出一批完整的四行输出，并写上批次间隔。

**为什么。** 三份作业练的是同一批谓词落在三层 API 上。集合层没有批次。RDD 层提交一次作业就把文件算完。DStream 层把输入切成批次，每批各提交一次，所以日志里的表头会反复出现。圈出一批，是为了让阅读的人知道这四行属于同一次间隔，而不是把四批的碎片拼在一起。

批次结果重复出现，不表示程序算了四遍全量文件。无状态时每一批只含这一间隔里到达的行。

**核对怎么用。** 截图上能指出间隔是 3 秒还是 5 秒，并能框住同一批里的四题输出。框外的表头是别的批次，不要加进这一批的人数。

**一句话。** 条件不变；Streaming 每隔几秒一个 Job，交作业时圈出一批并写上间隔。

```quiz
Streaming 截图里表头反复出现，交作业时应当怎么处理？
A. 把所有批次的人数加起来当作一份答案
B. 圈出一批完整输出，并写上批次间隔
C. 改回驱动器上的 `var` 循环，让表头只出现一次
D. 把 `local[2]` 改成 `local[1]` 以去掉重复
answer: B
why: 每隔几秒一个 Job，表头会重复。无状态结果只属于被圈出的那一批。间隔用 3 秒或 5 秒，并在说明里写上。
```

## 重点难点

这四题丢分，多半是端口不一致、把批次人数说成全局，或在 DStream 上直接 `take`。

- 四题条件与 Scala、Spark 版相同。一行从 socket 进来，八列顺序不变。
- `StreamingContext(sc, Seconds(5))`，间隔也可以是 3 秒。`local[2]` 不能省。
- `socketTextStream("localhost", 7777, StorageLevel.MEMORY_ONLY)`。端口不要一边 `7777`、一边 `9999`。
- 无状态打印的是这一批。要全量截图就把间隔设长，让一份文件落在一个批次里。
- 窗口累计：计数用 `reduceByKeyAndWindow`，窗口盖住发送时间。名单用 `window` 再在 `transform` 里过滤。
- `print` 默认 10 条。名单长时 `foreachRDD(_.collect().foreach(println))`，先确认数据量不大。
- 第一名在 `foreachRDD` 里 `sortBy` 降序再 `take(1)`。空批次 `isEmpty` 就跳过。空 RDD 的 `take` 正常返回空，不是程序坏了。
- `ssc.start()` 然后 `awaitTermination()`。先有数据源再启动。
- 截图圈出一批完整的四行输出，并写上批次间隔。表头重复是因为每隔几秒一个 Job。

## 例题

### 四题都挂在同一个 `rows` 上，启动放在最后

**字段。** socket 里一行一个学生，制表符拆开后长度必须是 8。下标 3 性别，5 手机，6 住址，7 成绩。住址形如 `河南省郑州市1号`。

**这一批怎么来。** 间隔 5 秒只是例子，改成 3 秒也可以。端口 `7777`，存储 `MEMORY_ONLY`。master 用 `local[2]`。

```scala
val ssc = new StreamingContext(sc, Seconds(5))
val lines = ssc.socketTextStream("localhost", 7777, StorageLevel.MEMORY_ONLY)
val rows = lines.map(_.split("\t")).filter(_.length == 8)
```

**每班男生人数。** 与 RDD 版相同的 `(班级, 1)` 再 `reduceByKey`，输出用 `print`。无状态时这是本批人数。

```scala
rows.filter(_(3) == "男")
  .map(x => (x(2), 1))
  .reduceByKey(_ + _)
  .print()
```

**家不是郑州的名单。** 滤住址，拼姓名和住址。`print` 只打前 10 条；要全量且行数不大时，改成 `foreachRDD(_.collect().foreach(println))`。窗口版没有键可加，用 `window` 合成 RDD，再在 `transform` 里过滤。

```scala
rows.filter(!_(6).contains("郑州"))
  .map(x => x(0) + " " + x(6))
  .print()
```

**后四位含 4 的男女人数。** 先 `takeRight(4)` 再 `contains("4")`，按性别 `reduceByKey`，`print`。

```scala
rows.filter(_(5).takeRight(4).contains("4"))
  .map(x => (x(3), 1))
  .reduceByKey(_ + _)
  .print()
```

**80 分及以上哪个市最多。** `cityOf` 与前两份作业相同。`reduceByKey` 之后进入 `foreachRDD`，空批跳过，非空则降序 `take(1)`。需要累计时把 `reduceByKey` 换成 `reduceByKeyAndWindow`。最后才 `start` 和 `awaitTermination`。

```scala
def cityOf(loc: String) = loc.substring(0, loc.indexOf("市") + 1)

rows.filter(_(7).toInt >= 80)
  .map(x => (cityOf(x(6)), 1))
  .reduceByKey(_ + _)
  .foreachRDD { rdd =>
    if (!rdd.isEmpty()) {
      val top = rdd.sortBy(_._2, ascending = false).take(1)
      println(top.mkString)
    }
  }

ssc.start()
ssc.awaitTermination()
```

**怎么核对。** 生成器与 `7777` 对齐。圈出一批完整的四行输出，旁边写上 3 秒或 5 秒。无状态的数字只解释这一批。若间隔足够长、一份文件落在一批里，这一批就是全量。

**易错。**

- 生成器和 Streaming 的端口不一致，一边 `7777`，一边 `9999`。
- 在 DStream 上调用 RDD 才有的 `sortBy(...).take`，编译失败。排序进 `foreachRDD`。
- 把每个批次的「郑州市 3 人」加成全局，没有开窗口，数字却按全局来解释。

## 章节检测

1. `socketTextStream` 的主机、端口和存储级别是什么？为什么要 `local[2]`？批次间隔一般取哪两个值？
2. 无状态 `reduceByKey` 的结果属于哪一段时间？想在一个批次里看到全量文件时，间隔要怎么设？
3. 窗口累计时，计数和名单各换什么写法？`print` 默认打多少条，名单很长时改什么？
4. 市名第一名为什么不能直接写在 DStream 上？空批次怎么处理？交截图时要圈出什么？

> 先自己做上面 4 题，做完再往下看对照答案。要写明结果是一批还是窗口。

### 对照答案

1. `localhost`、`7777`、`StorageLevel.MEMORY_ONLY`。接收和计算至少两个线程，所以 `local[2]`。间隔用 3 秒或 5 秒；太短时一批里只有零星几行。端口必须和生成器一致，不要一边 `7777`、一边 `9999`。
2. 无状态结果只是当前批次，不是从启动到现在的总和。作业不要求累计时，把间隔设长，让生成器在一个批次里送完整份文件，截图就是全量。
3. 计数把 `reduceByKey` 换成 `reduceByKeyAndWindow`，窗口长度盖住发送时间。名单用 `window` 把多批合成 RDD，再在 `transform` 里过滤。`print` 默认前 10 条。名单长时用 `foreachRDD(_.collect().foreach(println))`，先确认数据量不大。
4. `sortBy(...).take` 是 RDD 的方法，挂在 DStream 上编译失败，所以放进 `foreachRDD`。空批次用 `isEmpty` 跳过；空 RDD 的 `take` 正常返回空，不要当成程序坏了。最后 `ssc.start()` 和 `awaitTermination()`。截图圈出一批完整的四行输出，并写上批次间隔。过滤条件与前两份作业相同。

## 本章总结

先压成能默写的几条：

- 八列从 `7777` 进来，间隔 3 秒或 5 秒，`local[2]`，`MEMORY_ONLY`。
- 无状态等于这一批。全量截图靠把整份文件送进一个批次。
- 累计用 `reduceByKeyAndWindow`；名单窗口用 `window` 加 `transform`。
- 第一名在非空 RDD 上降序 `take(1)`。`print` 默认 10 条。
- 交作业圈出一批，写上间隔。表头重复是因为每隔几秒一个 Job。

复习时盖住例题，自己说出三份作业里结果各算几次。然后说明「郑州市 3 人」在没有窗口时不能当成全局。

个人的例子、当场补上的话和自己的易错，记在这一页最下面的「本章档案」里。它只存在这台浏览器里，换浏览器或清掉站点数据就不会还在。要长期留下，再抄进这一章的 Markdown。
