# 异常速查表（Java + Spring）

> 本项目统一使用本页格式查询异常。`★` 表示本项目已写 handler 处理。

---

## 一、Java 异常总谱

```
Throwable                              ← 所有"能抛出去的东西"的祖宗
├── Error                              ← JVM 级灾难，程序不该 catch
│   ├── OutOfMemoryError               OOM，内存耗尽
│   ├── StackOverflowError             栈溢出（无限递归）
│   └── NoClassDefFoundError           类加载失败
└── Exception                          ← 程序层面的异常
    ├── 受检 checked（编译器强制 try-catch 或 throws）
    │   ├── IOException
    │   │   ├── FileNotFoundException
    │   │   └── EOFException
    │   ├── SQLException
    │   ├── ClassNotFoundException
    │   ├── InterruptedException
    │   └── ParseException
    └── RuntimeException（非受检，编译器不管，本项目业务异常都挂这里）
        ├── NullPointerException               空指针
        ├── ArithmeticException                除以 0
        ├── ClassCastException                 类型强转失败
        ├── IllegalArgumentException           参数不合法
        │   └── NumberFormatException          "abc" → Integer.parseInt
        ├── IllegalStateException              对象状态不对
        ├── IndexOutOfBoundsException
        │   ├── ArrayIndexOutOfBoundsException
        │   └── StringIndexOutOfBoundsException
        ├── UnsupportedOperationException      不支持的操作
        ├── ConcurrentModificationException    遍历时修改集合
        └── BusinessException                  ★ 自定义业务异常（extends RuntimeException）
            ├── （示例）UserNotFoundException
            ├── （示例）StockNotEnoughException
            └── （示例）OrderStatusException
```

**受检 vs 非受检，怎么选？**

| | checked（extends Exception） | unchecked（extends RuntimeException） |
|---|---|---|
| 编译器 | 强制你 try-catch / throws | 不管 |
| 适合 | 调用方**必须处理且能恢复**（文件、网络） | 业务规则不满足，**就地无法恢复** |
| 项目选择 | 不用 | 业务异常统一用这个 |

---

## 二、Spring MVC 异常（按请求链路的三段分）

```
请求进入
│
├─【阶段 1：参数解析 / 校验（还没进你的 Controller 方法）】
│   ├── HttpMessageNotReadableException          JSON 语法错误 / 无法反序列化
│   ├── MethodArgumentNotValidException          @Valid 校验失败            ★
│   ├── MethodArgumentTypeMismatchException      /users/abc 转不成 Long
│   ├── MissingServletRequestParameterException  缺 @RequestParam
│   ├── MissingPathVariableException             @PathVariable 名字对不上
│   ├── HttpRequestMethodNotSupportedException   GET/POST 用错（405）
│   └── HttpMediaTypeNotSupportedException       Content-Type 不对（415）
│
├─【阶段 2：你的方法执行中】
│   ├── BusinessException                        业务规则不满足            ★
│   ├── NullPointerException 等运行时异常        漏判空 → 500
│   └── DataAccessException（Spring 数据层统一父类，接库后才用得上）
│       ├── DuplicateKeyException                唯一键冲突
│       ├── DataIntegrityViolationException      约束违反（非空/外键）
│       └── EmptyResultDataAccessException       期望 1 条却 0 条
│
└─【阶段 3：返回序列化】
    └── HttpMessageNotWritableException          对象转 JSON 失败
```

### 场景 → 异常 → HTTP → 处理人

| 你做了什么 | 抛出的异常 | HTTP | 谁处理 |
|---|---|---|---|
| `/api/users/abc` | `MethodArgumentTypeMismatchException` | 400 | 暂无 handler（默认格式） |
| 请求体 JSON 少个括号 | `HttpMessageNotReadableException` | 400 | 暂无 handler |
| 手机号格式错 | `MethodArgumentNotValidException` | 200（body code 400） | `GlobalExceptionHandler.handleValidException` ★ |
| 查一个不存在的用户 | `BusinessException(404, ...)` | 200（body code 404） | `GlobalExceptionHandler.handleBusinessException` ★ |
| 忘记 `@RequestBody` | 字段全 null → 校验失败 | 400 | 同第 3 行 |
| 用 GET 调 POST 接口 | `HttpRequestMethodNotSupportedException` | 405 | Spring 默认 |
| 没带 `Content-Type` | `HttpMediaTypeNotSupportedException` | 415 | Spring 默认 |

---

## 三、`catch` / `@ExceptionHandler` 的顺序规则

**永远是"具体在前，宽泛在后"**，否则宽泛的会把具体的吃掉：

```java
try {
    ...
} catch (BusinessException e) {   // 具体
} catch (RuntimeException e) {    // 较宽
} catch (Exception e) {           // 最宽（兜底）
}
```

`@ExceptionHandler` 同理：

```java
@ExceptionHandler(BusinessException.class)          // 具体，优先
@ExceptionHandler(RuntimeException.class)           // 次之
@ExceptionHandler(Exception.class)                  // 兜底
```

Spring 按异常类型**精确匹配 → 父类 → 兜底**；两个 handler 争同一类型会在**启动时**报 `Ambiguous @ExceptionHandler`。

---

## 四、新增一个业务异常的标准三步

1. 在 `com.delivery.common.exception` 下建类，`extends RuntimeException`
2. 构造器带 `code` + `message`（可参考 `BusinessException`）
3. **不用改 handler**——现有 `@ExceptionHandler(BusinessException.class)` 会自动接住子类（Spring 支持父类兜底）

> 什么时候才需要细分异常？当**同一个异常类型要用不同 HTTP/业务码**时。现在一个 `BusinessException` 足够。

---

## 五、本项目当前约定

| 场景 | 用什么 | 业务码 |
|---|---|---|
| 业务规则不满足 | `throw new BusinessException(code, message)` | 自定义（404/409…） |
| 入参校验 | DTO 注解 + `@Valid` | 固定 400 |
| 未预期异常 | 暂未兜底（返回 500） | — |
| HTTP 状态码 | **恒为 200**，业务结果看 `body.code` | — |
