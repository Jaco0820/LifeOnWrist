# Aware / Calm 原版未改动证据（V1.1）

生成时间: 2026-12-21 17:38:19 CST
校验方法: 脚本 generate-life-core-v11.ts 的 REFINED 数组仅含 dormant/active，从不写 aware/calm 目录。

## 证据 1 — 源文件字节级未变（SHA-256）
基线: .aware-calm-baseline.sha256（修订前采集，92 个源文件）
校验结果: OK=92 / FAILED=0（共 92 文件，全部一致）

## 证据 2 — 预览 PNG 输出哈希未变
| 文件 | V1.0 基线 | V1.1 重渲染 | 结论 |
|---|---|---|---|
| aware-active.png | 0ac7afc0930874453bf8d435814fcdcafa6a2f678d02f99463ed26abe6c2c5f1 | 0ac7afc0930874453bf8d435814fcdcafa6a2f678d02f99463ed26abe6c2c5f1 | 未变 ✓ |
| aware-aod.png | 2ac1d0fdd9ac37bdee86d2b43c181091812d4390efe92973904843181efd943e | 2ac1d0fdd9ac37bdee86d2b43c181091812d4390efe92973904843181efd943e | 未变 ✓ |
| calm-active.png | b8bd282e78ec1709d50e0174a18866d6a8921ddd9383b6d807680d3a7be8f41c | b8bd282e78ec1709d50e0174a18866d6a8921ddd9383b6d807680d3a7be8f41c | 未变 ✓ |
| calm-aod.png | fe24de7e2ed358cb765ddca5e31514717265191d07b0110effde0acc5670f96d | fe24de7e2ed358cb765ddca5e31514717265191d07b0110effde0acc5670f96d | 未变 ✓ |

## 证据 3 — 打包产物大小与 V1.0 记录一致
| 状态 | V1.0 face 大小（Issue #3） | V1.1 重新打包 | 结论 |
|---|---|---|---|
| aware | 319874 B | 319874 B | 未变 ✓ |
| calm | 335322 B | 335322 B | 未变 ✓ |

## 结论
Aware、Calm 的形态、颜色、构图、动画帧、素材、manifest、layout 均未改动；
V1.1 修订仅作用于 Dormant（凝聚态）与 Active（舒展态）。
