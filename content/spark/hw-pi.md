# 计算 Pi

这是部署章的提交题，程序不用自己写。跑的是 Spark 自带的 `SparkPi`，最后一个参数是切片数。课上的规则是：学号序号是多少，这个参数就写多少。例如序号 15，就传 `15`。

## 命令

在已经能跑 YARN 的机器上执行。jar 的路径以你们 `/zzti/libs/spark` 为准。

```bash
spark-submit --class org.apache.spark.examples.SparkPi \
  --master yarn --deploy-mode cluster \
  /zzti/libs/spark/examples/jars/spark-examples_2.12-3.4.3.jar 15
```

`deploy-mode cluster` 表示 Driver 在集群里。Pi 的那一行 `Pi is roughly ...` 打在某个容器的标准输出里，不在你敲命令的终端里。

## 日志收成一个文件

1. 在 YARN 的应用页面找到这次 Application，点进最终成功、并且输出了结果的那个容器。
2. 或到对应宿主机的 `userlogs` 目录，进入类似 `container_1728606641643_0023_01_000001` 的文件夹。
3. 这个目录里会有 `stdout`、`stderr`、`prelaunch.out`、`launch_container.sh` 等。题目要求把该容器的所有日志合成一个文件。
4. 在该目录执行 `cat * > 姓名拼音_序号.txt`，例如 `zhangsan_15.txt`。文件名用你自己的姓名和序号，不要用示例里的张三。

合成前先 `ls`，确认目录里真有 `stdout`，并且里面有 `Pi is roughly`。合成后再 `grep` 一次这句，避免收成空文件。

## 结果怎么看

切片越多，随机点越多，估计越稳，但作业只要求按序号传参，不要求把 Pi 算到某一位。不同序号的输出不会完全相同。

## 易错

- 把 `15` 写成别人的序号，文件名和参数对不上。
- 用了 `--deploy-mode client`，然后在本机找 `userlogs`，日志不在那个路径。
- `cat *` 时 shell 的当前目录不是容器目录，合成了别的文件。
- jar 仍写着旧版本。你们集群是 `spark-examples_2.12-3.4.3.jar`。
