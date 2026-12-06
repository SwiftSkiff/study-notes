# 上机二：路由器配置

## 本章导学

eNSP 里一台路由器接一台 PC。先把接口地址配通，再做 Console 密码和 Telnet。ping 不通就不要先查远程登录。

这一次要能回答四件事：地址写在哪个接口上，提示符现在是哪一层视图，Console 怎样才算设上了密码，Telnet 连的是哪一个 IP。阅读按六节走。核心知识里的选择题检查操作顺序，例题按实验里要敲的命令往下做。

## 核心知识

### 接口地址先通，再谈远程登录

**基础。** 路由器 GE0/0/0 上执行 `ip address 192.168.1.1 24`，然后 `undo shutdown`。PC 配 192.168.1.2/24，网关 192.168.1.1。PC ping 192.168.1.1 通了，再做远程登录。

**为什么。** Telnet 和 Console 密码都靠这条链路已经能转发。接口若仍是 shutdown，地址写了也出不去。PC 的掩码和路由器不一致时，两边会把对方看成别的网段，ping 同样失败。远程登录连的是路由器地址 192.168.1.1，不是 PC 自己的 192.168.1.2。

**怎样做。** 先在接口视图写地址并 `undo shutdown`，再在 PC 上填写 192.168.1.2/24 和网关 192.168.1.1，然后 `ping 192.168.1.1`。通了再进入后面的 Console 和 Telnet。

```quiz
PC 已经配成 192.168.1.2/24，网关 192.168.1.1。下一步验证链路时，ping 的目的地址应是哪一个？
A. 192.168.1.2
B. 192.168.1.255
C. 192.168.1.1
D. 127.0.0.1
answer: C
why: 这一步要证明 PC 能到达路由器接口。192.168.1.1 是 GE0/0/0 的地址，也是 PC 的网关。通了以后才做 Telnet。
```

### 用户视图和系统视图

**基础。** `<Huawei>` 是用户视图。在里面执行 `system-view` 进入 `[Huawei]`，这是系统视图。配地址必须再进 `interface GigabitEthernet0/0/0`。`quit` 只退一层。报告里各截一次提示符。

**为什么。** 命令能不能用，取决于当前视图。停在用户视图时，接口地址和 vty 都配不进去。`quit` 从接口视图先回到系统视图，再 quit 一次才回到用户视图。提示符本身就是报告里的证据：尖括号是用户视图，方括号是系统视图。

**怎样做。** 按 `<Huawei>`、`system-view`、`[Huawei]`、`interface GigabitEthernet0/0/0` 的顺序截图。每配完一层用 `quit` 退一层，看提示符有没有回到上一层。

```quiz
提示符还是 <Huawei>。此时要给 GE0/0/0 写 IP 地址，第一件事是什么？
A. 直接输入 ip address 192.168.1.1 24
B. 先 system-view，再进入 interface GigabitEthernet0/0/0
C. 先 telnet 192.168.1.1，登录以后地址会自动写上
D. 在用户视图执行 undo shutdown
answer: B
why: 用户视图里不能配接口地址。system-view 进入系统视图后，还要进 interface GigabitEthernet0/0/0，地址才写在这块接口上。
```

### Console 口要先设密码

**基础。** 在系统视图执行 `user-interface console 0`。认证模式用 password，设上密码，权限级别 15。从 Console 口重新登录，不输密码就进不去，这条才算完成。

**为什么。** 权限级别 15 是为了登录以后能做配置。只把密码写在别的视图里，Console 口仍按原来的方式放行。重新登录是验收：不输密码进不去，说明认证模式已经作用在 console 0 上。

**怎样做。** 确认提示符已经是系统视图，再进 `user-interface console 0`，把认证模式设为 password，设密码，并把权限级别设为 15。保存之后从 Console 口退出再登一次。

```quiz
怎样才算 Console 密码这条已经做完？
A. 在用户视图里输入了一次密码字符串
B. 只要 ping 192.168.1.1 通了，Console 就自动要求密码
C. 从 Console 口重新登录，不输密码就进不去
D. PC 上执行 telnet 192.168.1.2 能打开
answer: C
why: 验收是重新从 Console 口登录。认证模式 password 作用在 console 0 上以后，不输密码进不去。ping 通只说明接口地址已经通。
```

### Telnet 走 vty 0 4

**基础。** 在系统视图执行 `user-interface vty 0 4`，同样设密码，并执行 `protocol inbound telnet`。PC 命令行执行 `telnet 192.168.1.1`。登录后执行 `display ip interface brief`，接口应是 up。

**为什么。** vty 0 4 是远程登录用的虚拟终端。没有 `protocol inbound telnet` 时，这条线路不接受 Telnet。配置必须在系统视图里完成；还停在用户视图就去配 vty，命令不会写到路由器上。连错到 PC 自己的地址，等于没有去问路由器。

**怎样做。** ping 通之后再配 vty。PC 上只 telnet 192.168.1.1。进去以后用 `display ip interface brief` 看 GE0/0/0 是不是 up。被拒绝时，先看 vty 有没有放行 telnet，再看配置是不是在系统视图里做的。

```quiz
PC 已经能 ping 通 192.168.1.1。Telnet 仍被拒绝。先查哪一件事？
A. 把 PC 的地址改成 192.168.1.1，再 telnet 自己
B. 把 Console 口 shutdown，Telnet 才会通
C. 在用户视图里重复输入 system-view 四次
D. vty 0 4 是否执行了 protocol inbound telnet，以及配置时是否已经离开用户视图
answer: D
why: Telnet 被拒绝时，先看 vty 有没有放行 telnet，以及当时是不是还停在用户视图。链路已经 ping 通，就不必先改 PC 地址。
```

## 重点难点

- 路由器 GE0/0/0：`ip address 192.168.1.1 24`，然后 `undo shutdown`。PC：192.168.1.2/24，网关 192.168.1.1。
- 先 `ping 192.168.1.1`。不通就先查接口有没有 `undo shutdown`，以及 PC 掩码和路由器是否一致。
- `<Huawei>` 里 `system-view` 才到 `[Huawei]`。配地址要进 `interface GigabitEthernet0/0/0`。`quit` 只退一层。
- Console：`user-interface console 0`，认证模式 password，设密码，权限级别 15。重新登录，不输密码进不去。
- Telnet：`user-interface vty 0 4`，设密码，`protocol inbound telnet`。PC 执行 `telnet 192.168.1.1`，不要连 PC 自己。
- 登录后 `display ip interface brief`，接口应是 up。
- Telnet 拒绝：vty 没放行 telnet，或还停在用户视图就去配 vty。

## 例题

### 把一台路由器和一台 PC 配到能 Telnet

**要敲的命令。** 路由器上按这个顺序做：

- `system-view`
- `interface GigabitEthernet0/0/0`
- `ip address 192.168.1.1 24`
- `undo shutdown`
- `quit` 退回系统视图
- `user-interface console 0`，认证模式 password，设密码，权限级别 15
- `quit` 后再进 `user-interface vty 0 4`，设密码，执行 `protocol inbound telnet`

PC 上把地址设为 192.168.1.2/24，网关 192.168.1.1。然后执行 `ping 192.168.1.1`。通了以后执行 `telnet 192.168.1.1`。登录后执行 `display ip interface brief`。

**要看的输出。** 提示符从 `<Huawei>` 变成 `[Huawei]`，进入接口后提示符再变一次。ping 看有没有来自 192.168.1.1 的回应。Telnet 看是否出现登录提示并要求密码。`display ip interface brief` 里看 GE0/0/0 的物理和协议状态是不是 up。Console 重新登录时，看不输密码能否被拦住。

**报告里写什么。** 各截一次用户视图、系统视图和接口视图的提示符。写下 GE0/0/0 的地址 192.168.1.1/24、PC 的 192.168.1.2/24 和网关。Console 写明认证模式 password 和权限级别 15，并写重新登录的结果。Telnet 写明连的是 192.168.1.1，以及 `protocol inbound telnet`。附上 ping 和 `display ip interface brief` 的输出。

**怎样算做完。** PC 能 ping 通 192.168.1.1。Console 口重新登录时，不输密码进不去。PC 执行 `telnet 192.168.1.1` 能进入路由器，并且 `display ip interface brief` 里该接口是 up。

**易错。**

- 接口没有 `undo shutdown`，或 PC 掩码和 192.168.1.1/24 不一致。
- 在 `<Huawei>` 里直接写地址或配 vty。
- `quit` 一次就以为已经回到用户视图。
- `telnet 192.168.1.2`，连到了 PC 自己。
- vty 没有 `protocol inbound telnet`。
- ping 还没通就先改 Telnet。

## 章节检测

1. GE0/0/0 和 PC 各应写成什么地址？为什么要先 ping 再做 Telnet？
2. `<Huawei>` 和 `[Huawei]` 差在哪？`quit` 一次会退到哪里？
3. Console 的认证模式、权限级别，以及怎样验收密码已经生效？
4. Telnet 应连接哪个地址？被拒绝时先看哪两处？

> 先自己做上面 4 题，做完再往下看对照答案。要写出视图和命令，不要只写「配一下路由器」。

### 对照答案

1. 路由器 GE0/0/0 是 `ip address 192.168.1.1 24`，并且要 `undo shutdown`。PC 是 192.168.1.2/24，网关 192.168.1.1。先 `ping 192.168.1.1`。不通时查接口是否仍 shutdown，以及两边掩码是否一致。链路不通时，Telnet 失败说明不了 vty。
2. `<Huawei>` 是用户视图，执行 `system-view` 进入 `[Huawei]` 系统视图。地址要在 `interface GigabitEthernet0/0/0` 里写。`quit` 只退一层：接口视图退回系统视图，再 quit 才回到用户视图。报告里各截一次提示符。
3. `user-interface console 0`，认证模式 password，设密码，权限级别 15。从 Console 口重新登录，不输密码就进不去，这条才算完成。
4. PC 执行 `telnet 192.168.1.1`，连路由器，不要连 192.168.1.2。vty 是 `user-interface vty 0 4`，并要有 `protocol inbound telnet`。拒绝时先看有没有放行 telnet，以及配置时是否还停在用户视图。登录后 `display ip interface brief` 里接口应是 up。

## 本章总结

- GE0/0/0：`ip address 192.168.1.1 24`，然后 `undo shutdown`。PC：192.168.1.2/24，网关 192.168.1.1。
- 先 ping 192.168.1.1，通了再做远程登录。
- `<Huawei>` 经 `system-view` 到 `[Huawei]`。接口视图里才写地址。`quit` 只退一层。
- Console：`user-interface console 0`，认证模式 password，权限级别 15。重新登录，不输密码进不去。
- Telnet：`user-interface vty 0 4`，`protocol inbound telnet`，PC 执行 `telnet 192.168.1.1`。
- 登录后 `display ip interface brief`，接口应是 up。

个人的例子、当场补上的话和自己的易错，记在这一页最下面的「本章档案」里。它只存在这台浏览器里，换浏览器或清掉站点数据就不会还在。要长期留下，再抄进这一章的 Markdown。
