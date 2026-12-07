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

## 2026.12.4
浏览器
  → Tomcat（8080 端口监听）
  → DispatcherServlet        ← Spring MVC 的"总调度台"，所有请求先到这
  → HandlerMapping           ← 查表：哪个方法能处理这个 URL？
  → UserController.getUserById()   ← 到这，才开始执行你的代码

  DispatcherServlet让注解生效

  DispatcherServlet 把活派给 HandlerMapping，它按 URL 路径 + HTTP 方法（GET/POST）+ 注解 三样一起匹配。所以 /api/users 用 GET 和用 POST，会落到两个不同的方法

依赖注入（DI）：Spring 启动时发现 userService 字段标了 @Autowired，就把 UserServiceImpl 的实例塞进去

查不到扔给BusinessException，然后给GlobalExceptionHandler处理
异常不是"直接扔给"handler——中间还有一段：异常沿调用栈向上冒泡，经过 Controller（它没有 try-catch，所以继续往上），最后由 DispatcherServlet 的异常解析流程交给 @RestControllerAdvice。正因为 Controller 不 catch，你才能"写一次，全局生效"。

业务码是"内容"，HTTP 状态码是"信封"。信封完好（200），不代表信里是好消息（404）。
	                HTTP 状态码	                            业务 code
回答的问题	    通信层：请求到没到？服务器处理完没有？	        业务层：这件事成没成？
200 的含义	    "我收到了、我处理完了、这就是答复"	                    —
404 的含义	        这个URL 不存在	                        这个用户不存在

永远不要信任客户端（Never trust the client）

        套餐	                                里面装了什么	                                        管什么
spring-boot-starter-web	            Spring MVC + 内嵌 Tomcat + Jackson(JSON) + 日志	        跑 Web 服务：收 HTTP、路由、返回 JSON
spring-boot-starter-validation	    Jakarta Validation API + Hibernate Validator	    校验数据：@NotBlank 这些注解靠它才有实现

值	    @NotNull	@NotEmpty	@NotBlank
null	❌ 拒绝	    ❌ 拒绝	    ❌ 拒绝
""	    ✅ 通过	    ❌ 拒绝	    ❌ 拒绝
" "	    ✅ 通过	    ✅ 通过	    ❌ 拒绝
"abc"	✅ 通过	    ✅ 通过	    ✅ 通过
字符串一律用 @NotBlank；@NotBlank 只能用在 String 上，数字/对象才用 @NotNull

注解	                                干什么	                                        不写会怎样
@PostMapping	声明"这个方法是处理 POST 的"（@GetMapping 是 GET）	        前端 POST 进来 → 405 Method Not Allowed
@RequestBody	把请求体里的 JSON 反序列化成 UserCreateRequest 对象	        Spring 会去 URL 查询参数里找字段 → 全是 null → 校验失败
@Valid	        触发 DTO 上的 @NotBlank/@Pattern 校验	                  注解白写了，垃圾数据直接进 Service

HTTP 请求体 JSON
   ↓ ① @RequestBody 负责：反序列化（Jackson）
UserCreateRequest 对象        ← 到这一步，数据已经"进来了"
   ↓ ② @Valid 负责：触发校验器检查字段
通过 → 进 Service；不通过 → 抛 MethodArgumentNotValidException

请求进来
  │
  ├─【时刻 ①：还没进你的 Controller 方法】
  │     Spring 在做参数解析和校验
  │     ├─ JSON 语法坏了        → HttpMessageNotReadableException
  │     ├─ /users/abc 转不成 Long → MethodArgumentTypeMismatchException
  │     └─ @Valid 校验不过       → MethodArgumentNotValidException  ★
  │
  ├─【时刻 ②：你的方法开始执行】
  │     └─ 业务规则不满足 → BusinessException（你自己 throw 的）      ★
  │
  └─【时刻 ③：谁都没接住】
        └─ 交给 Spring 默认错误页（Whitelabel）

