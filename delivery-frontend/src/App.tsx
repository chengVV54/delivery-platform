import { useEffect, useState } from 'react'
import { Avatar, Button, Card, Form, Input, List, Space, Tag, message } from 'antd'
import request from './utils/request'

/** 和后端 entity/User 对应的类型 */
interface User {
  id: number
  username: string
  phone: string
  avatar: string | null
  createTime: string
}

/** 新增表单的字段：对应后端 dto/UserCreateRequest（只有这两个） */
interface CreateUserForm {
  username: string
  phone: string
}

export default function App() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form] = Form.useForm<CreateUserForm>()

  /**
   * 拉取用户列表。
   * 注意：request.ts 的响应拦截器已经判断了 code 并把 Result.data 解包出来，
   * 所以这里拿到的 data 直接就是 User[]，不用再 .data。
   */
  const loadUsers = async () => {
    setLoading(true)
    try {
      const data = await request.get<any, User[]>('/users/list')
      setUsers(data)
    } finally {
      setLoading(false)
    }
  }

  // 页面首次渲染时拉一次
  useEffect(() => {
    loadUsers()
  }, [])

  /**
   * 提交新增。
   * values 的形状是 { username, phone }，会被 axios 序列化成 JSON 放进请求体，
   * 后端 @RequestBody 再把它变成 UserCreateRequest。
   */
  const handleSubmit = async (values: CreateUserForm) => {
    setSubmitting(true)
    try {
      await request.post('/users', values)
      message.success('新增成功')
      form.resetFields()
      await loadUsers() // 重新拉列表，确保看到最新数据
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 16px' }}>
      <h1>外卖平台 · 用户管理</h1>

      <Card title="新增用户" style={{ marginBottom: 24 }}>
        <Form form={form} layout="inline" onFinish={handleSubmit}>
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="用户名" style={{ width: 160 }} />
          </Form.Item>

          <Form.Item
            name="phone"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确' },
            ]}
          >
            <Input placeholder="手机号" style={{ width: 180 }} />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting}>
              提交
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card title={`用户列表（${users.length}）`}>
        <List
          loading={loading}
          dataSource={users}
          renderItem={(user) => (
            <List.Item
              extra={<Tag color="blue">ID {user.id}</Tag>}
            >
              <List.Item.Meta
                avatar={
                  <Avatar src={user.avatar || undefined}>
                    {user.username?.charAt(0)}
                  </Avatar>
                }
                title={user.username}
                description={
                  <Space size="large" wrap>
                    <span>手机号：{user.phone}</span>
                    <span>
                      注册时间：
                      {user.createTime?.replace('T', ' ').slice(0, 19)}
                    </span>
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  )
}
