# 分布、排序、索引、TopK

四题还是 `students.data` 的 8 列。分布看年龄，排序看出生月份，索引看城市，TopK 看手机号后四位。Spark 里没有 `sorted` 和 `takeRight`，排序用 `sortBy`，最大的 K 个用降序后 `take`。

年龄按课件的算法：用年份相减，`2019` 或 `2024` 只是“现在”的替身，一次作业里固定一个数，不要混用。

## 年龄分布

```scala
rows.map { x =>
  val year = x(4).substring(0, 4).toInt
  (2024 - year, 1)
}.reduceByKey(_ + _)
  .sortByKey()
  .foreach(println)
```

生日格式是 `1997-02-10`，前四位是年。分布的结果是每个年龄一行计数。

## 按出生月份排序

月份取 `substring(5, 7)`，得到 `01` 到 `12`。题目是按月份大小排学生，不是把月份去重。输出姓名和月份，月份升序。

```scala
rows.map(x => (x(4).substring(5, 7), x(0)))
  .sortBy(_._1, ascending = true)
  .foreach(println)
```

同一个月里的先后，`sortBy` 不保证稳定。若要月份内再按姓名排，键写成 `(月份, 姓名)`。

## 同城姓名链表

城市取到“市”。`groupByKey` 这里是故意的：值是名单，没法先加成一个数。

```scala
def cityOf(loc: String) = loc.substring(0, loc.indexOf("市") + 1)

rows.map(x => (cityOf(x(6)), x(0)))
  .groupByKey()
  .mapValues(_.toList)
  .foreach(println)
```

Scala 集合版可以 `groupBy` 后直接拿到列表，所以不必再 `toList` 一次；RDD 的 `groupByKey` 给的是可迭代对象，要材料化成列表再打印。

## 手机号后四位最大的 3 个名字

后四位按数字比，而不是按字符串。`9999` 大于 `1000`。输出姓名和这四位。

```scala
rows.map(x => (x(0), x(5).takeRight(4).toInt))
  .sortBy(_._2, ascending = false)
  .take(3)
  .foreach(println)
```

`take(3)` 发生在排序之后。先 `take` 再排序，得到的是文件前面几个人，不是后四位最大的三个人。

## Spark SQL 里的近亲题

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

## 易错

- 年龄分布用了生日整串当键，结果一人一组。
- TopK 用字符串排序，`999` 会排在 `1000` 前面。
- `groupByKey` 之后在驱动器上拼字符串，数据一大就撑住。这题学生量小，可以；习惯上名单很长时要再想想要不要只留计数。
