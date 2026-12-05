# 上机二：路由器配置

eNSP 里一台路由器接一台 PC。先让接口通，再做 Console 密码和 Telnet。

## 地址

路由器 GE0/0/0：`ip address 192.168.1.1 24`，然后 `undo shutdown`。PC：192.168.1.2/24，网关 192.168.1.1。PC ping 192.168.1.1 通了，再做远程登录。

## 视图

`<Huawei>` 里执行 `system-view` 进入 `[Huawei]`。配地址必须再进 `interface GigabitEthernet0/0/0`。`quit` 只退一层。报告里各截一次提示符。

## Console

`user-interface console 0`，认证模式 password，设密码，权限级别 15。从 Console 口重新登录，不输密码就进不去，才算这条完成。

## Telnet

`user-interface vty 0 4`，同样设密码，`protocol inbound telnet`。PC 命令行执行 `telnet 192.168.1.1`。连的是路由器地址，不是 PC 自己。登录后 `display ip interface brief`，接口应是 up。

## 对不上时

ping 不通：接口没 `undo shutdown`，或 PC 掩码和路由器不一致。Telnet 拒绝：vty 没放行 telnet，或还停在用户视图就去配 vty。
