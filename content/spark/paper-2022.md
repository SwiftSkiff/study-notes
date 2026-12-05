# 2022–2023 秋 Spark 期末

闭卷，120 分钟。原卷不放在这里。按题型和分值复习，做完回到对应章节对。

## 卷面结构

- 单选 20 题，每题 2 分，共 40 分。答案要填进表里，不要只圈在题干旁边。
- 填空 20 分。考的是术语和算子名字，空很短。
- 简答 3 题，共 18 分。每题 6 分，要求能说出区别，不是只写一个名词。
- 编程 22 分。Scala 词频、RDD 词频落到 HDFS、电影评分统计。

## 选择会绕到这些点

- 定义变量用 `val`，类型树里 `Long` 属于 `AnyVal`，`List[String]` 不能装字符字面量。
- 类里可以再写类，函数里可以再写函数。数组整体乘 2 不会自动作用到每个元素，要用 `map` 或 `for`/`yield`。
- 字符串下标从 0 开始，`take(1)` 和 `takeRight(1)` 才是首尾。
- 无监督看 `K-means`。`reduceByKey` 一定是宽依赖，`map` 和 `filter` 不是。
- Spark SQL 对标的是 Hive。运行模式有 local、YARN、Standalone，没有“互联模式”。
- `df.show(10)` 看前 10 行。数据处理单元是 RDD。DStream 上做聚合用 `reduce`。MP4 这种非结构化视频不能直接当 Spark SQL 的表。

对应第 2、4、5、8、11、13、16 章。

## 填空要能写出来

- 快是因为基于内存计算。
- 显示 DataFrame 用 `show`，收成数组用 `collect`。
- 四大组件：Spark Core、Spark SQL、Spark Streaming、MLlib。GraphX 可以当作扩展，卷子若问四个，先写这四个。
- 在 Spark 上跑 SQL 的是 Spark SQL。
- 缓存的两个方法是 `cache` 和 `persist`。

## 简答三问

1. Core 的数据模型是 RDD，SQL 是 DataFrame / Dataset，Streaming 是 DStream。各用一句话写它解决什么。
2. DataFrame 和 Dataset 都建立在 RDD 上，三者能互转。再写出版本、有没有列名、编译期能不能查字段，至少三点。
3. 窄依赖是父分区最多被一个子分区使用。宽依赖是一个父分区被多个子分区使用，`reduceByKey` 属于这一类。

## 编程怎么准备

先写纯 Scala：`Array("A B A", ...)` 用 `flatMap(_.split(" "))`、`groupBy` 或 `fold` 数词频。再写 RDD 版：`textFile`、按正则 `[\s+.'$]` 切开、去掉空白、`map` 成对、`reduceByKey`、按次数降序、滤掉次数不大于 2 的、`saveAsTextFile`。电影评分题只做两件：不同 movieID 的个数，以及出现次数最多的 movieID。`sc` 按题目假设已经有了。

## 自测

1. `2 * a` 和 `a.map(_ * 2)` 差在哪里？
2. 为什么 `reduceByKey` 不能和 `map` 一样在分区内做完？
3. 不看笔记，写出四大组件和它们的数据模型。
