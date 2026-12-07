# 学习进度 · 外卖平台后端（手敲项目）

> **用法**：新开会话时，把本文件贴给 AI，说一句「读 `docs/process.md`，按里面的进度和教学约定继续教我，用模式 B」。
> **维护**：每完成一个小步，把 `[ ]` 改成 `[x]`；每完成一个大步，在「十、变更记录」补一行。

---

## 一、学习者与教学约定

- **学习者**：Java 后端 0 基础。能背出分层架构（前端 → Controller → DTO → Service 接口 → Impl → Mapper → SQL → Result），但**不能独立写代码**。
- **目标**：深度学习 Java 后端，不是"能跑就行"。
- **前端**：由 AI 写，学习者只读 + 做浏览器联调观察。
- **后端**：学习者亲手敲，AI 只给步骤、骨架、提示，**不先给完整答案**。

### 协作模式（说关键词即可）

| 关键词 | AI 的行为 |
|---|---|
| 「模式 A」 | 只讲原理 + 画链路，不碰代码 |
| 「模式 B」 | 一次只发一步，学习者敲完回「好了/报错」，再发下一步 |
| 「模式 C」 | 学习者自己写完，AI 按「能跑吗 / 分层对吗 / 有哪些坑」三档 review，只挑最关键的 3 个问题 |
| 「给提示」 | 只给提示阶梯，不给代码 |
| 「对答案」 | 学习者敲完，AI 给标准实现 + diff 讲解 |

### 教学原则

1. **一次只加一个新变量**（例如接 MySQL 时，不同时加新功能）。
2. **5 分钟规则**：卡住超过 5 分钟就提问，格式「我想做 X；我写了 Y；报错 Z（贴最后 3 行）；我猜是 W」。
3. **手敲不复制**；每一步都有可执行的验收命令（`mvn compile` / `curl`）。
4. 先讲"为什么这么设计"，再讲"怎么写"。
5. 一个功能一个 git commit。

---

## 二、项目快照

| 项 | 值 |
|---|---|
| 仓库路径 | `/home/xzcc/learn-git/delivery-platform` |
| 后端 | Spring Boot 3.2.0 / Java 17 / MyBatis-Plus 3.5.5 / Lombok / starter-validation |
| 前端 | React 19 + TypeScript + Vite 8 + Ant Design 6 + Axios |
| 数据库 | **尚未接入**（`application.yml` 排除了 DataSourceAutoConfiguration 与 MybatisPlusAutoConfiguration） |
| 环境 | Ubuntu 26.04，JDK 17，Maven 3.9.12，Node 22，MySQL 8.4（已装未用） |
| 端口 | 后端 8080，前端 5173（Vite 代理 `/api` → 8080） |
| 数据 | `UserMapper` 中的 `static List<User> FAKE_USERS`，**重启即清空**，id = size + 1 |

```bash
# 后端启动
cd delivery-backend && mvn spring-boot:run
# 前端启动
cd delivery-frontend && npm install && npm run dev
```

---

## 三、进度总览

| 大步 | 名称 | 小步进度 | 状态 |
|---|---|---|---|
| 第 1 步 | 按 id 查用户（打通第一条完整链路） | 6/6 | ✅ 完成 |
| 第 2 步 | 新增用户（DTO + 参数校验） | 6/6 | ✅ 完成 |
| **第 3 步** | **前后端联调** | **1/6** | **🚧 进行中** |
| 第 4 步 | 分页 + 条件搜索 | 0/6 | ⬜ 未开始 |
| 第 5 步 | 接入真实 MySQL | 0/6 | ⬜ 未开始 |
| 第 6 步 | 第二个实体（商家/菜品） | — | ⬜ 未开始 |
| 第 7 步 | 订单 + 事务 | — | ⬜ 未开始 |

图例：✅ 完成 / 🚧 进行中 / ⬜ 未开始

---

## 四、分步明细

### 第 1 步：按 id 查用户 ✅ 6/6

| 小步 | 做了什么 | 关键知识点 |
|---|---|---|
| 1/6 | 填 `BusinessException`（code + message，继承 `RuntimeException`） | 异常是对象；`super(message)`；checked vs unchecked；`getCode` 大小写 |
| 2/6 | `UserMapper.selectById(Long)` 遍历假数据 | `Long` 比较必须 `.equals()`，不能用 `==` |
| 3/6 | `UserService` 接口加 `getUserById(Long)` | 接口方法隐式 `public abstract`；改接口 → 实现类必须跟上（否则编译报错） |
| 4/6 | `UserServiceImpl` 判空并 `throw` | 业务规则放 Service；卫语句（early return）；漏 import → 找不到符号 |
| 5/6 | `UserController` 加 `@GetMapping("/{id}")` + `@PathVariable` | 路径拼接（类前缀 + 方法路径）；占位符 |
| 6/6 | `GlobalExceptionHandler` + `@RestControllerAdvice` | 全局异常；业务码 vs HTTP 状态码；HTTP 仍返回 200 |

### 第 2 步：新增用户 ✅ 6/6

| 小步 | 做了什么 | 关键知识点 |
|---|---|---|
| 1/6 | 写接口契约 + `pom.xml` 加 `spring-boot-starter-validation` | 契约先行；starter 是依赖套餐；父 POM 管版本（不写 version） |
| 2/6 | 新建 `dto/UserCreateRequest`（username、phone） | DTO 白名单；`@NotBlank` vs `@NotNull`；正则 `\\d{9}`；`jakarta` 不是 `javax` |
| 3/6 | `UserMapper.insert(User)` 生成自增 id | 返回值要带 id；真实项目 `insert` 返回 int 并回填 id |
| 4/6 | `UserServiceImpl.createUser` 做 DTO → Entity | 转换边界 = 信任边界；`createTime` 服务端生成 |
| 5/6 | `UserController` 加 `@PostMapping` + `@RequestBody` + `@Valid` | 三注解分工；JSON 反序列化；校验在进方法**之前** |
| 6/6 | `GlobalExceptionHandler` 加校验异常 handler | `MethodArgumentNotValidException`；`BindingResult`；`getFieldErrors().get(0).getDefaultMessage()` |

### 第 3 步：前后端联调 🚧 1/6

| 小步 | 内容 | 状态 |
|---|---|---|
| 1/6 | 重写 `App.tsx`（新增表单 + 用户列表），改 `index.html` 标题 | ✅ 完成（AI 写，学习者读） |
| 2/6 | `npm install` → `npm run dev`，验证 5173 页面与 `/api` 代理 | 🟡 环境已由 AI 启动并验证，学习者需亲自打开确认 |
| 3/6 | 正常流程联调：F12 → Network，观察 `POST /api/users` 的 Payload / Response / Status | ⬜ 待做 |
| 4/6 | 异常流程联调：前端 rules 拦截 vs 绕过前端后后端返回 `code:400` | ⬜ 待做 |
| 5/6 | 提交代码：后端 commit + 前端 commit（分开） | ⬜ 待做 |
| 6/6 | 复盘：前端代码 ↔ 后端概念对照（Controller↔request、Result.data↔拦截器…） | ⬜ 待做 |

### 第 4 步：分页 + 条件搜索（计划）

| 小步 | 内容 |
|---|---|
| 1/6 | 定契约：`GET /api/users/page?page=1&size=10&keyword=张` |
| 2/6 | 设计返回结构 `PageResult<T>`（total / pages / list） |
| 3/6 | `UserMapper.selectPage(keyword, page, size)`（内存分页） |
| 4/6 | `UserService.getUserPage(...)` |
| 5/6 | `UserController` 用 `@RequestParam` 接查询参数 |
| 6/6 | 前端加搜索框与分页器，联调 |

---

## 五、接口清单 + 验收命令

```bash
# 1. 列表
curl -s http://localhost:8080/api/users/list

# 2. 按 id 查（存在）
curl -s http://localhost:8080/api/users/1

# 3. 按 id 查（不存在 → 业务码 404，HTTP 200）
curl -s http://localhost:8080/api/users/99
# → {"code":404,"message":"用户不存在","data":null}

# 4. 新增
curl -s -X POST http://localhost:8080/api/users \
  -H 'Content-Type: application/json' \
  -d '{"username":"王五","phone":"13800138001"}'

# 5. 校验失败
curl -s -X POST http://localhost:8080/api/users \
  -H 'Content-Type: application/json' -d '{"username":"测试","phone":"123"}'
# → {"code":400,"message":"手机号格式不正确","data":null}

# 6. 空用户名
curl -s -X POST http://localhost:8080/api/users \
  -H 'Content-Type: application/json' -d '{"username":"","phone":"13800138002"}'
# → {"code":400,"message":"用户名不能为空","data":null}
```

**尚未处理（返回 Spring 默认错误格式 `{"timestamp","status","error","path"}`）**：
- `/api/users/abc`（`MethodArgumentTypeMismatchException`）
- 坏 JSON（`HttpMessageNotReadableException`）
- 缺 `Content-Type`（415）

---

## 六、代码约定（必须遵守）

1. **统一返回**：所有接口返回 `Result<T>`（code / message / data）。
2. **业务码 vs HTTP 状态码**：HTTP 恒为 200，业务结果看 `body.code`（前端 `request.ts` 就是这么判断的）。
3. **DTO 白名单**：入参用 DTO，只声明允许前端提交的字段；`id`、`createTime` 由服务端生成。
4. **三层职责**：Controller 只做翻译；Service 管规则与异常；Mapper 管取数。
5. **异常分两类**：业务规则 → Service 抛 `BusinessException`；参数校验 → `@Valid` 抛 `MethodArgumentNotValidException`（在进入方法**之前**）。
6. **全局处理**：`@RestControllerAdvice` + `@ExceptionHandler(具体异常类)`，按异常类型精确匹配。
7. **路径拼接**：类上 `@RequestMapping("/api/users")` + 方法上 `@GetMapping("/list")` = `/api/users/list`。
8. **包装类型优先**：id 用 `Long`（可空、对应 BIGINT、四层签名一致）。
9. **接口方法不写 `public`**（隐式 public abstract）；实现类方法写 `@Override`。

---

## 七、文件地图

```
delivery-backend/src/main/java/com/delivery/
├── DeliveryApplication.java          启动类
├── common/
│   ├── Result.java                   统一返回体（success / error）
│   ├── ResultCode.java               【空文件，未使用】
│   └── exception/
│       ├── BusinessException.java    业务异常（extends RuntimeException）
│       ├── GlobalExceptionHandler.java  两个 handler
│       └── config/*.java             【空文件：MybatisPlusConfig、WebMvcConfig】
├── controller/UserController.java    GET /list、GET /{id}、POST /
├── dto/UserCreateRequest.java        新增入参（username、phone + 校验）
├── entity/User.java                  id、username、phone、avatar、createTime
├── mapper/UserMapper.java            假数据：selectAll、selectById、insert
└── service/
    ├── UserService.java              接口
    └── impl/UserServiceImpl.java     实现

delivery-frontend/src/
├── App.tsx                           用户管理页（表单 + 列表）
└── utils/request.ts                  Axios 封装 + 拦截器（解包 data、弹错误）
```

---

## 八、已踩过的坑（复习清单）

1. 方法写在 interface 的 `}` 外面 → 「需要 class、interface、enum 或 record」。
2. `long` / `Integer` 与 `Long` 签名不一致 → 无法转换。
3. 忘记 `import` → 找不到符号（`BusinessException`、`UserCreateRequest` 都踩过）。
4. 调用方法忘写括号：`request.getUsername` → 找不到符号。
5. 拼写错误：`LocalDataTime` → 找不到符号。
6. 正则写成 `\\{9}`（`\d` 少了 d）→ 编译通过，运行时永远校验失败。
7. `getcode()` 小写 → 违反 JavaBean 规范。
8. `@NotNull` 不检查空串/空格；字符串用 `@NotBlank`。
9. `localhost:8080/` 的 Whitelabel 404 是正常的（没有 `/` 映射），不是服务挂了。
10. 改 Java 代码必须重启（项目无热部署）。

---

## 九、下一步

1. **先完成第 3 步的 2/6 ~ 6/6**（前端联调）。
2. 再做**第 4 步：分页 + 条件搜索**。
3. 之后是**第 5 步：接入 MySQL**。

---

## 十、变更记录

| 日期 | 内容 |
|---|---|
| 2026-12-03 | 第 1 步完成（6/6）：按 id 查询 + 业务异常 + 全局异常处理 |
| 2026-12-07 | 第 2 步完成（6/6）：DTO + `@RequestBody` + `@Valid` + 校验异常处理 |
| 2026-12-07 | 第 3 步 1/6：前端页面写完，环境启动并验证代理 |
