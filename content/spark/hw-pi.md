# 计算 Pi

## 本章导学

这是部署章的提交题，程序不用自己写。跑的是 Spark 自带的 `SparkPi`，最后一个参数是切片数。课上的规则是：学号序号是多少，这个参数就写多少。例如序号 15，就传 `15`。

读完要能答出四件事。`spark-submit` 的类名、master 和 jar 各写什么。`deploy-mode cluster` 时 `Pi is roughly` 打在哪里。容器目录里有哪些日志，合成文件叫什么。切片数变了，估计会怎样变，作业又要求精确到哪一位。

阅读按六节走。参数、提交、日志、读结果这四处按「基础 / 为什么 / 核对怎么用 / 一句话」读完。命令和文件名留在例题里照着核对，不要换成别人的序号。章节检测先做再对答案。

## 核心知识

### 切片数等于学号序号，程序用自带的 SparkPi

**基础。** 类是 `org.apache.spark.examples.SparkPi`。jar 是集群上的 `spark-examples_2.12-3.4.3.jar`，路径以 `/zzti/libs/spark` 为准，完整位置是 `/zzti/libs/spark/examples/jars/spark-examples_2.12-3.4.3.jar`。最后一个参数是切片数，写自己的序号。序号 15 就传 `15`，文件名里的序号也是这一个数。

**为什么。** SparkPi 用随机点落在正方形和内切圆里的比例估计圆周率。切片越多，随机点越多，估计越稳。作业只要求按序号传参，不要求把 Pi 算到某一位。不同序号的输出不会完全相同，所以不能抄别人的那一行数字，也不能把参数写成别人的序号。

jar 名里的 `2.12` 和 `3.4.3` 对着你们集群上的 Spark 示例包。仍写旧版本时，提交会找不到类或找不到文件。

**核对怎么用。** 提交前看命令最后一个数是不是自己的序号。跑完后的 `Pi is roughly` 只用来证明这次参数生效，不用来和 3.1416 逐位比对。

**一句话。** 类用自带的 `SparkPi`，切片数等于学号序号，jar 用 `spark-examples_2.12-3.4.3.jar`。

```quiz
序号是 15 时，`SparkPi` 最后一个参数应写多少？
A. 固定写 1000，以便更接近圆周率
B. 写 15，和自己的序号一致
C. 写同组另一个同学的序号
D. 不写参数，让程序自己决定切片
answer: B
why: 课上的规则是学号序号是多少，切片参数就写多少。作业不要求把 Pi 算到某一位，不同序号的输出也不会完全相同。
```

### cluster 模式下 Driver 在集群里，结果不在敲命令的终端

**基础。** 在已经能跑 YARN 的机器上执行。`--master yarn` 把应用交给 YARN，`--deploy-mode cluster` 表示 Driver 在集群里。

```bash
spark-submit --class org.apache.spark.examples.SparkPi \
  --master yarn --deploy-mode cluster \
  /zzti/libs/spark/examples/jars/spark-examples_2.12-3.4.3.jar 15
```

`Pi is roughly ...` 打在某个容器的标准输出里，不在你敲命令的终端里。

**为什么。** cluster 模式下，驱动进程跑在集群的 ApplicationMaster 里，标准输出跟着那个容器走。终端上通常只看得到提交是否被接受。改成 `--deploy-mode client` 时，Driver 在你敲命令的那台机器上，日志就不在集群宿主机的 `userlogs` 那条路径里。作业要交的是容器日志，所以模式要和找日志的地方一致。

**核对怎么用。** 命令四段一起看：类名、`yarn`、`cluster`、jar 加序号。终端里没有 `Pi is roughly` 是 cluster 模式的正常现象，接着去 YARN 页面找应用，而不是改成在本机乱搜。

**一句话。** `yarn` 加 `cluster`，Pi 的那一行在容器标准输出里。

```quiz
`--deploy-mode cluster` 时，`Pi is roughly` 打在哪里？
A. 敲 `spark-submit` 的那个终端里
B. 跑 Driver 的那个容器的标准输出里
C. jar 文件的末尾
D. 学生本机的 Scala 源码目录
answer: B
why: cluster 模式的 Driver 在集群里。这行结果在容器的 stdout 中，不在提交命令的终端里。
```

### 成功容器里的日志合成一个「姓名_序号」文件

**基础。** 收日志按这个顺序：

1. 在 YARN 的应用页面找到这次 Application，点进最终成功、并且输出了结果的那个容器。
2. 或到对应宿主机的 `userlogs` 目录，进入类似 `container_1728606641643_0023_01_000001` 的文件夹。
3. 这个目录里会有 `stdout`、`stderr`、`prelaunch.out`、`launch_container.sh` 等。题目要求把该容器的所有日志合成一个文件。
4. 在该目录执行 `cat * > 姓名拼音_序号.txt`，例如 `zhangsan_15.txt`。文件名用你自己的姓名和序号，不要用示例里的张三。

合成前先 `ls`，确认目录里真有 `stdout`，并且里面有 `Pi is roughly`。合成后再 `grep` 一次这句，避免收成空文件。

**为什么。** 一次应用会有多个容器。失败容器或没有跑到打印语句的容器，合出来的文件里没有结果行。`cat *` 依赖 shell 的当前目录：人站在别的目录时，星号展开的是另一批文件，合成结果就不是这份容器日志。文件名里的序号要和提交参数相同，批改时才能对上是哪一次运行。

**核对怎么用。** `ls` 看到 `stdout` 后再 `cat`。`grep` 到 `Pi is roughly` 才算文件非空且收对了容器。文件名是自己的姓名拼音加自己的序号。

**一句话。** 在成功容器的目录里 `cat *` 成 `姓名拼音_序号.txt`，并用 `grep` 确认结果行在里面。

```quiz
合成日志时，`cat *` 之前必须先确认什么？
A. 当前目录是别的同学的家目录
B. 当前目录是成功容器的日志目录，里面有带 `Pi is roughly` 的 `stdout`
C. 本机 Desktop 上有一份旧的 Pi 源码
D. 文件名固定写成 `zhangsan_15.txt`
answer: B
why: `cat *` 展开的是当前目录。要先 `ls` 确认 `stdout` 和结果行，合成后再 `grep`。文件名用自己的姓名和序号。
```

### 切片只按序号交，不按小数位数判对错

**基础。** 切片越多，随机点越多，估计越稳。作业只要求按序号传参，不要求把 Pi 算到某一位。不同序号的输出不会完全相同。

**为什么。** 每个切片贡献一批随机点，点越多，比例越不容易被少数样本带偏。序号小的同学点数少，估计可以离 3.14 更远，这仍然是按规则交的作业。把参数改成一个「更好看」的大数，文件名和参数就对不上。

**核对怎么用。** 结果行存在、序号和文件名一致，就完成了这一问。不同同学的 `Pi is roughly` 不相同是预期现象。

**一句话。** 看结果行在不在，不看它和圆周率差了第几位。

```quiz
两个同学的序号不同，他们的 `Pi is roughly` 会怎样？
A. 必须打印出完全相同的小数
B. 可以不同，因为切片数不同，随机点的数量不同
C. 序号大的一定打印出更短的日志文件名
D. 只有序号为 15 的运行才有这行输出
answer: B
why: 切片数等于各自的序号，点数不同，估计就不会完全相同。作业不要求精确到某一位。
```

## 重点难点

这一题丢分，多半是参数、模式、目录三者对不上，日志收成了空文件或别人的文件。

- 程序不用自己写。类名 `org.apache.spark.examples.SparkPi`。
- jar：`/zzti/libs/spark/examples/jars/spark-examples_2.12-3.4.3.jar`。不要留着旧版本的 jar 名。
- `--master yarn --deploy-mode cluster`。切片参数等于学号序号，例如 15 传 `15`。
- `Pi is roughly` 在容器标准输出，不在提交终端。`client` 模式的日志不在你后来去找的那份集群 `userlogs` 里。
- 容器目录类似 `container_1728606641643_0023_01_000001`，里面有 `stdout`、`stderr`、`prelaunch.out`、`launch_container.sh`。
- 在该目录 `cat * > 姓名拼音_序号.txt`。示例 `zhangsan_15.txt` 只说明格式，文件名用自己的姓名和序号。
- 先 `ls`，合成后再 `grep` `Pi is roughly`。
- 切片越多估计越稳，作业不按小数位判。不同序号的输出不同。

## 例题

### 从提交到合成文件

**提交。** 在已经能跑 YARN 的机器上执行。序号换成本人的。下面用 15 只是例子。

```bash
spark-submit --class org.apache.spark.examples.SparkPi \
  --master yarn --deploy-mode cluster \
  /zzti/libs/spark/examples/jars/spark-examples_2.12-3.4.3.jar 15
```

类名、`yarn`、`cluster`、jar、切片数五处都要在。`deploy-mode cluster` 表示 Driver 在集群里，所以终端里可以没有 `Pi is roughly`。

**找容器。** 在 YARN 应用页面点进最终成功、并且输出了结果的那个容器。或到宿主机 `userlogs` 下进入类似 `container_1728606641643_0023_01_000001` 的目录。目录里应有 `stdout`、`stderr`、`prelaunch.out`、`launch_container.sh` 等。

**合成。** 先 `ls`，确认有 `stdout` 且其中有 `Pi is roughly`。再在该目录执行：

```bash
cat * > zhangsan_15.txt
```

真正提交时把 `zhangsan_15` 换成自己的姓名拼音和自己的序号，不要交示例里的张三。合成后再 `grep` 一次 `Pi is roughly`，避免空文件。`cat *` 时当前目录必须是这个容器目录。

**结果。** 切片越多，随机点越多，估计越稳。作业只要求参数等于序号，不要求精确到某一位。不同序号的输出不会完全相同。

**易错。**

- 把 `15` 写成别人的序号，文件名和参数对不上。
- 用了 `--deploy-mode client`，然后在本机找 `userlogs`，日志不在那个路径。
- `cat *` 时 shell 的当前目录不是容器目录，合成了别的文件。
- jar 仍写着旧版本。你们集群是 `spark-examples_2.12-3.4.3.jar`。

## 章节检测

1. `spark-submit` 的类名、master、deploy-mode、jar 路径各是什么？序号 15 时最后一个参数是什么？
2. 为什么 `Pi is roughly` 不在敲命令的终端里？`--deploy-mode client` 会把找日志的路径带到哪里？
3. 容器目录里通常有哪些文件？合成命令和文件名怎么写？合成前后各查一次什么？
4. 切片数和估计的稳定性是什么关系？作业有没有要求把 Pi 算到某一位？

> 先自己做上面 4 题，做完再往下看对照答案。路径和文件名要写全，不要只写「去 YARN 上看」。

### 对照答案

1. 类是 `org.apache.spark.examples.SparkPi`，`--master yarn`，`--deploy-mode cluster`，jar 是 `/zzti/libs/spark/examples/jars/spark-examples_2.12-3.4.3.jar`。序号 15 时最后一个参数是 `15`。程序不用自己写。
2. cluster 模式下 Driver 在集群容器里，结果打在该容器的标准输出。client 模式的 Driver 在提交命令的那台机器上，再到集群 `userlogs` 里找，路径是错的。
3. 目录类似 `container_1728606641643_0023_01_000001`，其中有 `stdout`、`stderr`、`prelaunch.out`、`launch_container.sh` 等。在该目录 `cat * > 姓名拼音_序号.txt`，例如格式是 `zhangsan_15.txt`，但要用自己的姓名和序号。先 `ls` 确认 `stdout` 里有 `Pi is roughly`，合成后再 `grep` 这句。
4. 切片越多，随机点越多，估计越稳。作业只要求按序号传参，不要求精确到某一位。不同序号的输出不会完全相同。

## 本章总结

先压成能默写的几条：

- 自带 `SparkPi`，切片数等于学号序号。
- 命令是 `yarn`、`cluster`，jar 为 `/zzti/libs/spark/examples/jars/spark-examples_2.12-3.4.3.jar`。
- `Pi is roughly` 在成功容器的 `stdout`。先 `ls` 再 `cat *`，文件名是自己的 `姓名拼音_序号.txt`。
- 容器里还有 `stderr`、`prelaunch.out`、`launch_container.sh`。合成后再 `grep`。
- 不按小数位判对错。参数、模式、当前目录、jar 版本四者要对上。

复习时盖住例题，自己写出完整的 `spark-submit` 一行，并说出文件名的两个部分从哪来。

个人的例子、当场补上的话和自己的易错，记在这一页最下面的「本章档案」里。它只存在这台浏览器里，换浏览器或清掉站点数据就不会还在。要长期留下，再抄进这一章的 Markdown。
