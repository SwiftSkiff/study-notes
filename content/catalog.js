const CATALOG = {
  site: "学期复习",
  lede: "一门课一张牌。Spark 按课件写，组成原理和计算机网络按考研范围写，实验单独放在复盘里。老师原文不放进这个站点。",
  semesters: [
    {
      id: "2025-2026-1",
      title: "本学期",
      note: "本学期三门。再加一门，就在 subjects 里补一项。",
      subjects: [
        {
          id: "spark",
          mark: "Sp",
          art: "img/spark-card.jpg",
          vision: "img/vision-hydro.png",
          title: "Spark 系统与开发",
          teacher: "王尧",
          summary: "先把 Scala 的集合和变换算子写顺，再看 RDD、SQL、Streaming，最后用机器学习和问答语料把同一套数据再算一遍。",
          links: [
            { label: "老师仓库 my-spark", href: "https://github.com/wangyaomail/my-spark" },
            { label: "2024 课程视频", href: "https://www.bilibili.com/video/BV1pSHreTEDs" },
            { label: "2021 课程视频", href: "https://www.bilibili.com/video/BV1VM4y157vN" }
          ],
          groups: [
            { title: "开篇", ids: ["01"] },
            { title: "Scala", ids: ["02", "03", "04", "05", "06"] },
            { title: "Spark 核心", ids: ["07", "08", "09", "10"] },
            { title: "Spark SQL", ids: ["11", "12"] },
            { title: "Streaming", ids: ["13", "14", "15"] },
            { title: "机器学习与 NLP", ids: ["16", "17", "18"] }
          ],
          chapters: [
            { id: "01", title: "绪论：为什么要有 Spark", blurb: "迭代计算、内存、RDD 出现的原因", file: "content/spark/ch01.md" },
            { id: "02", title: "Scala 基本语法与函数式编程", blurb: "val、控制结构、高阶函数和柯里化", file: "content/spark/ch02.md" },
            { id: "03", title: "Scala 面向对象", blurb: "类、伴生对象、构造器和继承", file: "content/spark/ch03.md" },
            { id: "04", title: "Scala 集合", blurb: "Array、List、Map、模式匹配", file: "content/spark/ch04.md" },
            { id: "05", title: "Scala 变换算子", blurb: "map、flatMap、groupBy、fold", file: "content/spark/ch05.md" },
            { id: "06", title: "Scala 数据分析实验", blurb: "问答语料的清洗、统计和情感词", file: "content/spark/ch06.md" },
            { id: "07", title: "部署与编译", blurb: "local、YARN，以及 SparkPi", file: "content/spark/ch07.md" },
            { id: "08", title: "编程基础", blurb: "Transformation、Action，和学生数据八类题", file: "content/spark/ch08.md" },
            { id: "09", title: "架构", blurb: "RDD、DAG、Driver 和两种 YARN 模式", file: "content/spark/ch09.md" },
            { id: "10", title: "编程进阶", blurb: "分区、宽窄依赖、缓存、累加器和广播", file: "content/spark/ch10.md" },
            { id: "11", title: "Spark SQL 编程基础", blurb: "DataFrame、临时表和同一批统计题", file: "content/spark/ch11.md" },
            { id: "12", title: "Spark SQL 架构", blurb: "Dataset、ORC、Parquet 和执行计划", file: "content/spark/ch12.md" },
            { id: "13", title: "Spark Streaming 编程基础", blurb: "DStream、socket 源和微批次统计", file: "content/spark/ch13.md" },
            { id: "14", title: "Spark Streaming 架构", blurb: "窗口、状态、Structured Streaming", file: "content/spark/ch14.md" },
            { id: "15", title: "Spark Streaming 编程进阶", blurb: "outputMode 和 Kafka", file: "content/spark/ch15.md" },
            { id: "16", title: "机器学习基础", blurb: "西瓜数据、特征列和四个分类器", file: "content/spark/ch16.md" },
            { id: "17", title: "机器学习进阶", blurb: "MovieLens 和 ALS 推荐", file: "content/spark/ch17.md" },
            { id: "18", title: "Spark NLP 实验", blurb: "用 SQL 重做问答语料，再接到分类回归", file: "content/spark/ch18.md" }
          ],
          homework: [
            { id: "scala", title: "Scala 流式四题", blurb: "班级男生、非郑州、手机后四位、80 分城市", file: "content/spark/hw-scala.md" },
            { id: "nlp", title: "数据分析实验", blurb: "标题长度、topic、点赞和标签正负面", file: "content/spark/hw-nlp.md" },
            { id: "pi", title: "计算 Pi", blurb: "spark-submit 和容器日志怎么合并", file: "content/spark/hw-pi.md" },
            { id: "spark", title: "Spark 四题", blurb: "同一组统计改成 RDD", file: "content/spark/hw-spark.md" },
            { id: "rdd", title: "分布、排序、索引、TopK", blurb: "年龄、出生月、同城名单、手机后四位", file: "content/spark/hw-rdd.md" },
            { id: "stream", title: "Spark Streaming 四题", blurb: "同一组统计改成微批次", file: "content/spark/hw-stream.md" }
          ],
          papers: [
            { id: "spark-2022", title: "2022–2023 秋 Spark 期末", blurb: "选择 40，填空 20，简答 18，编程 22", file: "content/spark/paper-2022.md", original: "raw/spark-2022.pdf" }
          ]
        },
        {
          id: "co",
          mark: "Co",
          art: "img/co-card.jpg",
          vision: "img/vision-pyro.png",
          title: "计算机组成原理",
          teacher: "实验课",
          summary: "按考研组成原理来写：数据、运算、存储、指令、CPU、总线和 I/O。老师这边目前只有 TEC-8 实验，所以实验台、寄存器、运算器和双端口存储器单列成章，后面拿到课件可以再补。",
          links: [],
          groups: [
            { title: "系统与数据", ids: ["01", "02", "03"] },
            { title: "运算与存储", ids: ["04", "05", "06", "07"] },
            { title: "指令与 CPU", ids: ["08", "09", "10"] },
            { title: "总线与 I/O", ids: ["11", "12"] },
            { title: "TEC-8 实验", ids: ["13", "14", "15", "16"] }
          ],
          chapters: [
            { id: "01", title: "系统概论与性能", blurb: "冯诺依曼、层次和 CPI、MIPS", file: "content/co/ch01.md" },
            { id: "02", title: "定点数与机器数", blurb: "原码、补码、移码和溢出", file: "content/co/ch02.md" },
            { id: "03", title: "浮点数与校验", blurb: "IEEE 754、规格化和奇偶校验", file: "content/co/ch03.md" },
            { id: "04", title: "运算方法和 ALU", blurb: "补码加减乘除，对照 74LS181", file: "content/co/ch04.md" },
            { id: "05", title: "主存", blurb: "SRAM、DRAM、扩展和刷新", file: "content/co/ch05.md" },
            { id: "06", title: "Cache", blurb: "映射、替换、写策略和命中率", file: "content/co/ch06.md" },
            { id: "07", title: "虚拟存储器", blurb: "页表、TLB 和缺页", file: "content/co/ch07.md" },
            { id: "08", title: "指令系统", blurb: "格式、寻址，以及 TEC-8 的 14 条指令", file: "content/co/ch08.md" },
            { id: "09", title: "CPU 与数据通路", blurb: "指令周期、单总线和寄存器传输", file: "content/co/ch09.md" },
            { id: "10", title: "控制器", blurb: "硬布线、微程序和微地址", file: "content/co/ch10.md" },
            { id: "11", title: "总线", blurb: "定时、仲裁和带宽", file: "content/co/ch11.md" },
            { id: "12", title: "I/O 与中断", blurb: "查询、中断、DMA，对照模型机中断", file: "content/co/ch12.md" },
            { id: "13", title: "实验：TEC-8 与寄存器堆", blurb: "实验一，R0 到 R3 的读写", file: "content/co/ch13.md" },
            { id: "14", title: "实验：运算器", blurb: "加、减、与、或和标志 C、Z", file: "content/co/ch14.md" },
            { id: "15", title: "实验：双端口存储器", blurb: "左端口写入，右端口读指令", file: "content/co/ch15.md" },
            { id: "16", title: "实验：数据通路与微程序", blurb: "取指、执行和中断返回", file: "content/co/ch16.md" }
          ],
          homework: [
            { id: "reg", title: "实验一：寄存器堆", blurb: "四组数据怎么写、怎么从 A/B 口读回", file: "content/co/hw-reg.md" },
            { id: "alu", title: "运算器四则", blurb: "M、S、CIN 和写回寄存器", file: "content/co/hw-alu.md" },
            { id: "mem", title: "双端口存储器", blurb: "10H 起写入 85H、60H、38H", file: "content/co/hw-mem.md" },
            { id: "cpu", title: "微程序与指令执行", blurb: "ADD、LD、ST、JC 各走哪几拍", file: "content/co/hw-cpu.md" }
          ],
          papers: [
            { id: "co-2021b", title: "2021 软件工程 期末 B", blurb: "选择为主：局部性、浮点、流水线、总线、寻址", file: "content/co/paper-2021b.md", original: "raw/co-2021b.pdf" }
          ]
        },
        {
          id: "net",
          mark: "Ne",
          art: "img/net-card.jpg",
          vision: "img/vision-electro.png",
          title: "计算机网络",
          teacher: "实验课",
          summary: "按考研计算机网络来写：体系结构、链路、IP、路由、TCP 和应用层。老师这边目前只有五次上机，所以命令、eNSP、子网划分和 Wireshark 抓包单列成章。",
          links: [],
          groups: [
            { title: "基础", ids: ["01", "02", "03", "04"] },
            { title: "网络层", ids: ["05", "06", "07", "08"] },
            { title: "传输与应用", ids: ["09", "10", "11"] },
            { title: "上机", ids: ["12", "13", "14", "15", "16"] }
          ],
          chapters: [
            { id: "01", title: "体系结构与性能", blurb: "分层、封装和四种时延", file: "content/net/ch01.md" },
            { id: "02", title: "物理层", blurb: "编码、信道容量和复用", file: "content/net/ch02.md" },
            { id: "03", title: "数据链路层", blurb: "成帧、CRC、滑动窗口", file: "content/net/ch03.md" },
            { id: "04", title: "以太网与设备", blurb: "CSMA/CD、MAC、交换机和 VLAN", file: "content/net/ch04.md" },
            { id: "05", title: "IP 地址与子网", blurb: "分类、CIDR 和最长前缀", file: "content/net/ch05.md" },
            { id: "06", title: "IPv4、ARP 与 ICMP", blurb: "首部字段、分片、ping 和 tracert", file: "content/net/ch06.md" },
            { id: "07", title: "路由协议", blurb: "RIP、OSPF 和 BGP", file: "content/net/ch07.md" },
            { id: "08", title: "IPv6、NAT 与 VPN", blurb: "地址不够时怎么扩展", file: "content/net/ch08.md" },
            { id: "09", title: "UDP 与可靠传输", blurb: "停止等待、GBN 和 SR", file: "content/net/ch09.md" },
            { id: "10", title: "TCP", blurb: "三次握手、流量控制和拥塞控制", file: "content/net/ch10.md" },
            { id: "11", title: "应用层", blurb: "DNS、HTTP、邮件和 FTP", file: "content/net/ch11.md" },
            { id: "12", title: "上机一：网络命令", blurb: "ping、ipconfig、netstat、route、arp、tracert", file: "content/net/ch12.md" },
            { id: "13", title: "上机二：eNSP 基本配置", blurb: "Console、Telnet 和命令视图", file: "content/net/ch13.md" },
            { id: "14", title: "上机三：子网划分", blurb: "按拓扑划分子网并在 eNSP 里验证", file: "content/net/ch14.md" },
            { id: "15", title: "上机四：IP 报文", blurb: "用 Wireshark 对照 IPv4 首部", file: "content/net/ch15.md" },
            { id: "16", title: "上机五：TCP 三次握手", blurb: "序号、确认号和 SYN、ACK", file: "content/net/ch16.md" }
          ],
          homework: [
            { id: "cmd", title: "上机一：网络命令", blurb: "六条命令各看什么、报告里写什么", file: "content/net/hw-cmd.md" },
            { id: "ensp", title: "上机二：路由器配置", blurb: "Console、Telnet 和视图切换", file: "content/net/hw-ensp.md" },
            { id: "subnet", title: "上机三：子网划分", blurb: "掩码、网络地址和可用主机", file: "content/net/hw-subnet.md" },
            { id: "ip", title: "上机四：IP 抓包", blurb: "首部字段怎么在 Wireshark 里对上", file: "content/net/hw-ip.md" },
            { id: "tcp", title: "上机五：TCP 握手", blurb: "三条报文的序号和标志位", file: "content/net/hw-tcp.md" }
          ],
          papers: [
            { id: "net-1617a", title: "2016–2017-1 网络 A 卷", blurb: "填空 20，选择 15，缩略语、判断、简答、计算", file: "content/net/paper-1617a.md", original: "raw/net-1617a.pdf" },
            { id: "net-2017b", title: "2017 级网络 B 卷", blurb: "填空、选择、缩略语、判断、简答、分片和拥塞", file: "content/net/paper-2017b.md", original: "raw/net-2017b.pdf" }
          ]
        },
        {
          id: "dm",
          mark: "Dm",
          art: "img/dm-card.jpg",
          vision: "img/vision-geo.png",
          title: "离散数学",
          teacher: "期末参考卷",
          summary: "笔记按离散数学这门课来写：命题、谓词、集合、关系、代数和图。老师原文目前只有这份期末参考卷，放在复习卷里。",
          links: [],
          groups: [
            { title: "逻辑", ids: ["01", "02", "03"] },
            { title: "集合与关系", ids: ["04", "05"] },
            { title: "代数与图", ids: ["06", "07", "08"] }
          ],
          chapters: [
            { id: "01", title: "命题与连接词", blurb: "命题、五个联结词，以及只有才怎么翻译", file: "content/dm/ch01.md" },
            { id: "02", title: "等值演算与范式", blurb: "主析取范式里的极小项个数等于成真赋值个数", file: "content/dm/ch02.md" },
            { id: "03", title: "谓词逻辑", blurb: "量词、否定，以及全称蕴含旁边的存在反例", file: "content/dm/ch03.md" },
            { id: "04", title: "集合", blurb: "幂集和笛卡尔积，空集当元素时先分清层次", file: "content/dm/ch04.md" },
            { id: "05", title: "关系", blurb: "等价、偏序、哈斯图，以及复合和关系矩阵", file: "content/dm/ch05.md" },
            { id: "06", title: "代数系统与模运算", blurb: "在题目给定的运算下求逆元，加法模和乘法模不是一回事", file: "content/dm/ch06.md" },
            { id: "07", title: "图的矩阵与连通", blurb: "邻接矩阵的幂数通路，再由可达矩阵判断强连通", file: "content/dm/ch07.md" },
            { id: "08", title: "树、割集与前缀码", blurb: "树的边数、基本割集个数，以及哈夫曼前缀码", file: "content/dm/ch08.md" }
          ],
          homework: [],
          papers: [
            { id: "dm-final", title: "离散数学期末参考卷", blurb: "选择、填空、证明、求解、计算和解答", file: "content/dm/paper-final.md", original: "raw/dm-final.pdf" }
          ]
        }
      ]
    }
  ]
};
