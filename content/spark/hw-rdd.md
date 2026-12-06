# 分布、排序、索引、TopK

## 本章导学

四题还是 `students.data` 的 8 列：姓名、学号、班级、性别、生日、手机、住址、成绩。住址形如 `河南省郑州市1号`。分布看年龄，排序看出生月份，索引看城市，TopK 看手机号后四位。Spark 里没有 `sorted` 和 `takeRight`，排序用 `sortBy`，最大的 K 个用降序后 `take`。

年龄按课件的算法：用年份相减。`2019` 或 `2024` 只是「现在」的替身，一次作业里固定一个数，不要混用。生日格式是 `1997-02-10`。

读完要能答出四件事。年龄的键为什么只取年份。月份排序为什么不去重，以及怎么加上第二排序键。同城名单为什么这里故意用 `groupByKey`。后四位为什么先 `toInt`，以及 `take(3)` 必须写在排序之后。

阅读按六节走。分布、月份、名单、TopK 这四处按「基础 / 为什么 / 核对怎么用 / 一句话」读完。Spark SQL 的近亲写法留在 TopK 这一节里对照。例题按字段走四段原代码。章节检测先做再对答案。

## 核心知识

### 年龄分布的键是年份差，结果按年龄排开

**基础。** 生日前四位是年。年龄写成「现在的年份减去出生年」，配上 1，再 `reduceByKey`。`sortByKey` 让年龄从小到大一行一个计数。

```scala
rows.map { x =>
  val year = x(4).substring(0, 4).toInt
  (2024 - year, 1)
}.reduceByKey(_ + _)
  .sortByKey()
  .foreach(println)
```

`1997-02-10` 的前四位是 `1997`。课件里的「现在」可以是 `2019` 或 `2024`，一次作业里只固定一个。

**为什么。** 分布要的是每个年龄有多少人。键若用生日整串，一天往往只有一个人，结果一人一组，看不出年龄分布。年份差把同一年出生的人收成同一个键，`reduceByKey` 得到的才是这个年龄的人数。

`sortByKey` 按键排序，年龄这个整数键会从小到大。它不改变计数，只改变打印顺序。`2019` 和 `2024` 混用时，同一个人会被算成两个年龄，分布无法和同学对答案。

**核对怎么用。** 抽 `1997-02-10`，用你固定的年份手算年龄，再在输出里找这一行的计数。同一年出生的若干人应落在同一个年龄上。输出应是每个年龄一行，而不是每个学生一行。

**一句话。** 年龄键是 `固定年份 - 生日前四位`，计数后 `sortByKey`。

```quiz
年龄分布若用整段生日当键，结果会变成什么样？
A. 每个年龄一行计数
B. 同一天往往一人一组，看不出年龄分布
C. 自动按月份合并
D. 后四位最大的三个人
answer: B
why: 生日整串几乎一人一个键。分布的键应是年份差，例如固定用 2024 减去 `1997-02-10` 的前四位。
```

### 按出生月份排序是给每个学生一个月份键

**基础。** 月份取 `substring(5, 7)`，`1997-02-10` 得到 `02`，范围是 `01` 到 `12`。题目是按月份大小排学生，不是把月份去重。输出姓名和月份，月份升序。

```scala
rows.map(x => (x(4).substring(5, 7), x(0)))
  .sortBy(_._1, ascending = true)
  .foreach(println)
```

同一个月里的先后，`sortBy` 不保证稳定。若要月份内再按姓名排，键写成 `(月份, 姓名)`。

**为什么。** `substring(5, 7)` 对着 `yyyy-MM-dd` 里月的两个字符：下标 5、6 是月，下标 7 是后面的横线，所以右端开区间停在 7。去重会把「每个学生及其月份」变成「有哪些月份」，题意就变了。

`sortBy` 只保证按你给的键有序。键只有月份时，二月里张三和李四谁先谁后，下次运行可以不同。把键写成二元组，先比月份再比姓名，同月内的顺序才固定。Spark 没有集合上的 `sorted`，也不要找 `takeRight` 来表示「按月份从大到小的尾巴」；升序就 `ascending = true`。

**核对怎么用。** 看输出第一列是不是 `01` 到 `12` 这种两位，行数是不是接近学生人数而不是 12。抽一个二月出生的人，确认他落在 `02` 那一段。

**一句话。** 月份是生日的 `substring(5, 7)`，按这个键升序排学生；同月再排姓名就把键写成二元组。

```quiz
`1997-02-10` 用 `substring(5, 7)` 得到什么？这题要不要按月份去重？
A. 得到 `02`，每个学生都保留，不去重
B. 得到 `1997`，并且每个月只留一行
C. 得到 `10`，再 `takeRight`
D. 得到整段生日，一人一组
answer: A
why: 下标 5 到 7 是月份 `02`。题目按月份排学生，行数仍是学生数。同月内要稳定顺序时，键写成 `(月份, 姓名)`。
```

### 同城名单的值是名字，所以这里用 `groupByKey`

**基础。** 城市取到「市」。`河南省郑州市1号` 得到 `河南省郑州市`。值是姓名，没法先加成一个数，所以 `groupByKey` 是故意的。

```scala
def cityOf(loc: String) = loc.substring(0, loc.indexOf("市") + 1)

rows.map(x => (cityOf(x(6)), x(0)))
  .groupByKey()
  .mapValues(_.toList)
  .foreach(println)
```

Scala 集合版可以 `groupBy` 后直接拿到列表，所以不必再 `toList` 一次。RDD 的 `groupByKey` 给的是可迭代对象，要材料化成列表再打印。

**为什么。** `reduceByKey` 要求值能合成一个值。姓名名单没有一个「相加」的定义，必须把同一个城市的姓名收到一起。`mapValues(_.toList)` 只动值，把迭代器收成列表，键仍然是城市。

在驱动器上把名单拼成一个大字符串，数据一大就会把驱动器撑住。这题学生量小，可以 `foreach` 或少量 `collect`。习惯上名单很长时，先想还要不要只留计数。计数才回到 `reduceByKey`。

**核对怎么用。** 抽一个住址，手算 `cityOf`，在输出里找这个城市，看自己的姓名在不在列表里。两个「郑州市」若一个带省、一个不带，会分成两个键，所以截取要包含「市」并且从字符串开头取到市。

**一句话。** 同城名单是 `(城市, 姓名)` 再 `groupByKey`，`mapValues` 收成 `List`。

```quiz
同城姓名为什么用 `groupByKey`，而人数题用 `reduceByKey`？
A. 姓名名单要收成一组值，不能先加成一个数
B. `groupByKey` 不会洗牌，所以更适合打印
C. `mapValues` 会自动按人数排序
D. RDD 的 `groupByKey` 已经返回 `List`，不必 `toList`
answer: A
why: 值是名单时必须把姓名收到一起。`groupByKey` 给的是可迭代对象，还要 `mapValues(_.toList)`。只计数时才用 `reduceByKey`。
```

### 后四位按整数取前三，SQL 近亲题只换分布的分档

**基础。** 手机号后四位最大的 3 个名字：后四位按数字比，而不是按字符串。`9999` 大于 `1000`。输出姓名和这四位。

```scala
rows.map(x => (x(0), x(5).takeRight(4).toInt))
  .sortBy(_._2, ascending = false)
  .take(3)
  .foreach(println)
```

`take(3)` 发生在排序之后。先 `take` 再排序，得到的是文件前面几个人，不是后四位最大的三个人。Spark 没有 `takeRight`，最大的 K 个用降序后的 `take`。

SQL 那份作业把分布换成成绩五档，其余三问同一手法：

```sql
select case
  when score < 60 then '<60'
  when score < 70 then '60-70'
  when score < 80 then '70-80'
  when score < 90 then '80-90'
  else '>=90'
end as band, count(*)
from students
group by band
```

出生月份是 `substring(birthday, 6, 2)`。同城名单可以用 `collect_list(name)`。后四位最大是 `order by cast(right(phone, 4) as int) desc limit 3`。

**为什么。** 字符串排序比的是字符。`"999"` 会排在 `"1000"` 前面，因为 `'9'` 大于 `'1'`，位数更短的也可能排到前面。`toInt` 之后 `9999` 才大于 `1000`。降序让最大的在前，`take(3)` 取前三个；升序再从右边拿，在 RDD 上没有 `takeRight`。

SQL 的 `substring(birthday, 6, 2)` 从第 6 个字符起取 2 位，对 `yyyy-MM-dd` 正好是月，和 Scala 的 `substring(5, 7)` 是同一段字符、两种下标习惯。`right(phone, 4)` 对应 `takeRight(4)`，`cast(... as int)` 对应 `toInt`，`limit 3` 对应 `take(3)`。五档的边界是 60、70、80、90，`else` 是 `>=90`。`case` 按书写顺序匹配，80 分不会掉进 `60-70`。

**核对怎么用。** 找后四位分别是 `9999` 和 `1000` 的两个人，确认整数排序下 `9999` 在前。再确认 `take(3)` 写在 `sortBy` 后面。SQL 五档用一个 59、一个 90 各验一次落在 `<60` 和 `>=90`。

**一句话。** TopK 是后四位 `toInt`、降序、`take(3)`；SQL 用 `right`、`cast`、`limit`，分布改成五档 `case`。

```quiz
先 `take(3)` 再排序，得到的是谁？
A. 后四位数值最大的三个人
B. 文件前面的几个人，不是后四位最大的三个
C. 每个月的第一名
D. 成绩 `>=90` 的全部学生
answer: B
why: `take(3)` 必须写在降序 `sortBy` 之后。先拿三条再排序，只是原文件前面的几个人。后四位要 `toInt`，`9999` 才大于 `1000`。
```

## 重点难点

这四题丢分，多半是键取得太细、TopK 用了字符串序，或把 `take` 写到了排序前面。

- 八列不变。分布看年龄，排序看月份，索引看城市，TopK 看手机后四位。
- 没有 `sorted`，也没有 `takeRight`。排序用 `sortBy`，最大的 K 个用降序后 `take`。
- 年龄：`substring(0, 4)` 再被 `2019` 或 `2024` 减，一次作业固定一个。键不要用生日整串。`reduceByKey` 后 `sortByKey`。
- 月份：`substring(5, 7)` 得到 `01` 到 `12`。排的是学生，不去重。`sortBy` 不稳定；同月再比姓名用键 `(月份, 姓名)`。
- 城市：`substring(0, indexOf("市") + 1)`。`groupByKey` 再 `mapValues(_.toList)`。集合版的 `groupBy` 已经是列表。
- 名单很长时不要在驱动器上拼大字符串。学生量小可以；只留计数时改回 `reduceByKey`。
- TopK：`(姓名, takeRight(4).toInt)`，降序 `take(3)`。字符串序会让 `999` 排在 `1000` 前面。
- SQL：五档 `<60`、`60-70`、`70-80`、`80-90`、`>=90`。月份 `substring(birthday, 6, 2)`。名单 `collect_list(name)`。后四位 `order by cast(right(phone, 4) as int) desc limit 3`。

## 例题

### 四题的键分别是年龄、月份、城市、后四位

**字段。** 生日在下标 4，形如 `1997-02-10`。手机在下标 5。住址在下标 6，形如 `河南省郑州市1号`。姓名在下标 0。成绩留给 SQL 五档。

**年龄分布。** 年份 `substring(0, 4)`，年龄是 `2024 - year`（或整份作业统一用的 `2019`），配 1，`reduceByKey`，`sortByKey`。核对：每个年龄一行，同一年出生的人在同一行。

```scala
rows.map { x =>
  val year = x(4).substring(0, 4).toInt
  (2024 - year, 1)
}.reduceByKey(_ + _)
  .sortByKey()
  .foreach(println)
```

**按出生月份排序。** `substring(5, 7)` 为键，姓名为值，升序。不去重。需要同月内按姓名排时，把键改成 `(月份, 姓名)`。

```scala
rows.map(x => (x(4).substring(5, 7), x(0)))
  .sortBy(_._1, ascending = true)
  .foreach(println)
```

**同城姓名链表。** `cityOf` 截到「市」，`groupByKey`，`mapValues(_.toList)`。核对：手算一个住址的城市，看姓名是否在那个列表里。

```scala
def cityOf(loc: String) = loc.substring(0, loc.indexOf("市") + 1)

rows.map(x => (cityOf(x(6)), x(0)))
  .groupByKey()
  .mapValues(_.toList)
  .foreach(println)
```

**后四位最大的 3 个名字。** `takeRight(4).toInt` 之后降序 `take(3)`。`9999` 应大于 `1000`。先 `take` 再排序只是文件前几人。

```scala
rows.map(x => (x(0), x(5).takeRight(4).toInt))
  .sortBy(_._2, ascending = false)
  .take(3)
  .foreach(println)
```

**SQL 近亲。** 分布换成五档，月份、名单、TopK 的手法与上面三问对应。

```sql
select case
  when score < 60 then '<60'
  when score < 70 then '60-70'
  when score < 80 then '70-80'
  when score < 90 then '80-90'
  else '>=90'
end as band, count(*)
from students
group by band
```

月份写成 `substring(birthday, 6, 2)`。同城名单用 `collect_list(name)`。后四位最大写成 `order by cast(right(phone, 4) as int) desc limit 3`。

**易错。**

- 年龄分布用了生日整串当键，结果一人一组。
- TopK 用字符串排序，`999` 会排在 `1000` 前面。
- `groupByKey` 之后在驱动器上拼字符串，数据一大就撑住。这题学生量小，可以；习惯上名单很长时要再想想要不要只留计数。
- `take(3)` 写在排序之前。
- 一次作业里混用 `2019` 和 `2024`。

## 章节检测

1. 年龄分布的键怎么从 `1997-02-10` 算出来？为什么不能用整段生日？`2019` 和 `2024` 怎么选？
2. 月份的 `substring(5, 7)` 得到什么？为什么不去重？怎样让同一个月里再按姓名排？
3. 同城名单为什么用 `groupByKey` 而不是 `reduceByKey`？`mapValues(_.toList)` 在补什么？
4. 后四位 Top3 的算子顺序是什么？SQL 五档和月份、名单、TopK 各用什么写法？

> 先自己做上面 4 题，做完再往下看对照答案。下标要写到具体数字。

### 对照答案

1. 前四位 `1997` 转成整数，被一次作业里固定的 `2024` 或 `2019` 减去，再配 1 做 `reduceByKey`，`sortByKey` 打印。整段生日会一人一组。两个「现在」不要混用。Spark 没有 `sorted` 和 `takeRight`。
2. `1997-02-10` 的 `substring(5, 7)` 是 `02`，月份从 `01` 到 `12`。题目排的是学生，不去重，输出姓名和月份，升序。`sortBy` 不保证同月内稳定；第二键写成 `(月份, 姓名)`。
3. 值是姓名列表，不能先加成一个数，所以故意 `groupByKey`。它给的是可迭代对象，`mapValues(_.toList)` 才变成列表。Scala 集合的 `groupBy` 已经是列表。学生量小可以打印；名单很长时不要在驱动器上拼大字符串，可以改成只留计数。
4. `(姓名, takeRight(4).toInt)`，`sortBy` 降序，再 `take(3)`。`9999` 大于 `1000`；字符串序会让 `999` 排在 `1000` 前。SQL 五档是 `<60`、`60-70`、`70-80`、`80-90`、`>=90`。月份 `substring(birthday, 6, 2)`，名单 `collect_list(name)`，TopK 是 `cast(right(phone, 4) as int)` 降序 `limit 3`。

## 本章总结

先压成能默写的几条：

- 年龄：年份差，固定 `2019` 或 `2024`，`reduceByKey` 再 `sortByKey`。
- 月份：`substring(5, 7)`，学生不去重；同月比姓名用二元组键。
- 同城：截到「市」，`groupByKey` 再 `toList`。
- TopK：后四位 `toInt`，降序后 `take(3)`。没有 `takeRight`。
- SQL：五档 `case`，`substring(birthday, 6, 2)`，`collect_list`，`right` 加 `limit 3`。

复习时盖住例题，用 `1997-02-10` 和 `河南省郑州市1号` 各写出一个键。然后说明先 `take` 再排序为什么不是 TopK。

个人的例子、当场补上的话和自己的易错，记在这一页最下面的「本章档案」里。它只存在这台浏览器里，换浏览器或清掉站点数据就不会还在。要长期留下，再抄进这一章的 Markdown。
