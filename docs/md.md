# 开发日志

- 2026-11-04：搭建前后端工程骨架，解决 TS 版本冲突与跨域代理；完成 User 实体类、UserMapper 假数据层、UserService 接口与实现类。

---

## 2026-11-05
- 完成后端 UserController 编写，打通前后端链路。
- 修复了 Axios 类型导入白屏、URL 大小写不一致导致的 404 等问题。
- 前端使用 Ant Design 的 List 和 Card 组件完成用户列表渲染。

## 2026-12-3
Throwable                      ← 所有"能抛出去的东西"的祖宗
├── Error                      ← JVM 级灾难（OOM），程序不该 catch
└── Exception                  ← 程序层面的异常
    ├── 受检异常 checked        ← IOException、SQLException...
    └── RuntimeException       ← 非受检 unchecked
        └── BusinessException  ← 你写的这个

                 extends Exception（受检）	                extends RuntimeException（非受检）
编译器管不管	  管：必须 try-catch，或在方法签名 throws	                不管，想抛就抛
后果	        每层方法签名都被污染，Controller 也得 throws	        可以一路冒泡到全局处理器
适合场景	     调用方必须处理且能恢复（读文件、连网络）	            业务规则不满足，调用方就地没法恢复