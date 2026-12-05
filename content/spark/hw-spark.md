# Spark 四题

和 Scala 流式四题是同一批统计，计算改成 RDD，不要在驱动器上 `collect` 之后再用集合方法交差。输入仍是 `students.data` 的 8 列。本地调试用 `local`，交到集群就换成 `yarn`。

## 启动

```scala
val sc = new SparkContext("local", "hw", System.getenv("SPARK_HOME"))
sc.setLogLevel("ERROR")
val rows = sc.textFile("input/students.data")
  .map(_.trim.split("\t"))
  .filter(_.length == 8)
rows.cache()
```

`cache` 是因为四题都会扫同一份数据。Windows 上如果保存结果失败，先按第 8 章设置 `hadoop.home.dir`。

## 每个班的男生人数

```scala
rows.filter(_(3) == "男")
  .map(x => (x(2), 1))
  .reduceByKey(_ + _)
  .foreach(println)
```

`foreach` 会在各 executor 上打印。人数不多时也可以 `collect` 回驱动器再排序打印，截图更整齐。

## 家不是郑州的名单

```scala
rows.filter(!_(6).contains("郑州"))
  .map(x => x(0) + "\t" + x(6))
  .foreach(println)
```

这是窄变换加一个 Action，没有洗牌。

## 手机后四位含 4 的男女人数

```scala
rows.filter(_(5).takeRight(4).contains("4"))
  .map(x => (x(3), 1))
  .reduceByKey(_ + _)
  .foreach(println)
```

和 Scala 版一样，必须先 `takeRight(4)` 再找字符 `4`。

## 80 分及以上，哪个市最多

```scala
def cityOf(loc: String) = loc.substring(0, loc.indexOf("市") + 1)

val cityCount = rows.filter(_(7).toInt >= 80)
  .map(x => (cityOf(x(6)), 1))
  .reduceByKey(_ + _)

val top = cityCount.sortBy(_._2, ascending = false).take(1)
println(top.mkString)
```

`take` 是 Action，会把第一名拉回驱动器。把 `cityCount.collect` 也打出来，并列时看得出来。

## 和 Scala 版对照

- 分组计数：集合用 `groupBy` 再取 `length`，RDD 用 `map` 成对再 `reduceByKey`。
- 看长度：集合用 `.length`，RDD 用 `.count()`。
- 最大的一条：集合 `sortBy` 后取 `head`，RDD 用 `sortBy(_, false)` 再 `take(1)`。

四题的过滤条件不要改。改的是算子落在哪一层。

## 易错

- 只写了 Transformation，没有 Action，程序结束但没有输出。
- `groupByKey` 把一个班的全部记录收到一台机器上。这四题只是计数，用 `reduceByKey`。
- 成绩列解析失败。先 `filter` 确认第 8 列是整数。
