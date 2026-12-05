# Spark Streaming 四题

还是那四题：每班男生人数、家不是郑州的名单、手机后四位含 4 的男女人数、80 分及以上哪个市最多。限制是只能用 Spark Streaming。一行学生从 socket 进来，字段顺序不变。

先把数据源跑起来，再开 Streaming。批次间隔用 3 秒或 5 秒，太短时截图里一批只有零星几行。`local[2]` 不能省。

## 这一批和全部

下面的写法都是无状态的：打印出来的是这个批次里的统计，不是从程序启动到现在的总和。作业若没有要求累计，就把批次间隔设长一点，让生成器在一个批次里送完整份文件，截图就是全量。若老师要求窗口内累计，把 `reduceByKey` 换成 `reduceByKeyAndWindow`，窗口长度盖住发送时间。

名单题没有键可加，窗口版用 `window` 把多批合成一个 RDD，再在 `transform` 里过滤。

## 每班男生人数

```scala
val ssc = new StreamingContext(sc, Seconds(5))
val lines = ssc.socketTextStream("localhost", 7777, StorageLevel.MEMORY_ONLY)
val rows = lines.map(_.split("\t")).filter(_.length == 8)

rows.filter(_(3) == "男")
  .map(x => (x(2), 1))
  .reduceByKey(_ + _)
  .print()
```

## 家不是郑州的名单

```scala
rows.filter(!_(6).contains("郑州"))
  .map(x => x(0) + " " + x(6))
  .print()
```

`print` 默认只打前 10 条。名单长时改用 `foreachRDD(_.collect().foreach(println))`，确认数据量不大再 `collect`。

## 后四位含 4 的男女人数

```scala
rows.filter(_(5).takeRight(4).contains("4"))
  .map(x => (x(3), 1))
  .reduceByKey(_ + _)
  .print()
```

## 80 分及以上哪个市最多

DStream 上不好直接 `take(1)`。放进 `foreachRDD`，在那个 RDD 里排序再取第一名。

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

空批次要跳过。生成器还没连上时，每个批次都是空的，不判断就会在 `take` 处看到空 RDD 的正常返回，容易当成程序坏了。

## 和前两份作业的差别

过滤条件和列下标完全一样。Scala 版的结果在驱动器内存里一次算完。Spark 版是一个 Job。Streaming 版是每隔几秒一个 Job，所以截图里会重复出现表头。交的时候圈出一批完整的四行输出，并写上批次间隔。

## 易错

- 生成器和 Streaming 的端口不一致，一边 7777，一边 9999。
- 在 DStream 上调用 RDD 才有的 `sortBy(...).take`，编译失败。排序进 `foreachRDD`。
- 把每个批次的“郑州市 3 人”加成全局，没有开窗口，数字却按全局来解释。
