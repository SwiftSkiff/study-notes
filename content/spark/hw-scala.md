# Scala 流式四题

只用本地集合的链式调用，不要写成 `var` 循环累加。数据是 `input/students.data`，一行 8 列，课件按制表符拆：姓名、学号、班级、性别、生日、手机、住址、成绩。住址形如 `河南省郑州市1号`。先把行解析成数组，再做题。

## 怎么核对

解析后打印前两行，确认性别在下标 3、手机在 5、住址在 6、成绩在 7。如果拆开只有 1 列，说明文件是空格而不是制表符，把 `split` 改成按空白拆。人数题可以对着某一班用眼睛数男生。城市题把 80 分以上的住址单独打出来，看出现最多的市是不是你的程序给出的那个。

## 公共解析

```scala
val rows = Source.fromFile("input/students.data", "UTF-8").getLines()
  .map(_.trim.split("\t"))
  .filter(_.length == 8)
  .toList
```

后面四题都从 `rows` 出发。`toList` 是为了能重复用；用 `Iterator` 的话第一条链会把它耗尽。

## 每个班的男生人数

留下性别为男的行，按班级分组，组的长度就是人数。

```scala
rows.filter(_(3) == "男")
  .groupBy(_(2))
  .map { case (cls, xs) => (cls, xs.length) }
  .toList
  .sortBy(_._1)
  .foreach(println)
```

## 家不是郑州的学生名单

“郑州”出现在“郑州市”里，用 `contains` 即可。名单要姓名，建议把住址一起打出来，交作业时好截图核对。

```scala
rows.filterNot(_(6).contains("郑州"))
  .map(x => (x(0), x(6)))
  .foreach(println)
```

## 手机号后四位里有 4 的男女人数

后四位是字符串的最后四个字符，不是数字取模。`13688552244` 的后四位是 `2244`，里面有 `4`。然后再按性别计数。

```scala
rows.filter(_(5).takeRight(4).contains("4"))
  .groupBy(_(3))
  .map { case (gender, xs) => (gender, xs.length) }
  .foreach(println)
```

只写 `contains("4")` 会把前面号段里的 4 也算进去，和题目不符。

## 80 分及以上，家在哪个市的人最多

成绩用 `toInt`，条件是 `>= 80`。市名取到“市”为止：`河南省郑州市1号` 得到 `河南省郑州市`。分组计数后取最大。空结果时不要 `maxBy`。

```scala
def cityOf(loc: String) = loc.substring(0, loc.indexOf("市") + 1)

val byCity = rows
  .filter(_(7).toInt >= 80)
  .map(x => cityOf(x(6)))
  .groupBy(identity)
  .map { case (city, xs) => (city, xs.length) }
  .toList
  .sortBy(-_._2)

println(byCity.head)
byCity.foreach(println)
```

把完整计数打出来，避免两个市并列时只看一个名字说不清。

## 易错

- 分组之后忘记取 `length`，打印出来的是学生列表。
- 成绩和 80 比的时候忘了 `toInt`，字符串比较会让 `"9"` 大于 `"80"`。
- “不是郑州”写成了“不是河南省”。省份都一样，过滤会把所有人去掉或一个都不去。
