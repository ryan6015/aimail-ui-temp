<template>
  <div>
    <div class="page-header">
      <div class="title-section">
        <h2>查询用户</h2>
        <p>Monitor email list information</p>
      </div>
    </div>

    <div class="table-container">
      <el-table
        :data="userData"
        style="width: 100%"
        :header-cell-style="{
          background: '#ffffff',
          color: '#0f172a',
          fontWeight: '800',
          borderBottom: 'none',
          fontSize: '15px',
        }"
        :cell-style="{
          borderBottom: '1px solid #f1f5f9',
          padding: '16px 0',
          color: '#475569',
          fontWeight: '500',
        }"
      >
        <el-table-column prop="userId" label="用户ID" width="100" align="center" />
        <el-table-column prop="userName" label="用户名" min-width="150" />
        <el-table-column prop="userPhone" label="手机号" min-width="150" />
        <el-table-column label="用户类型" min-width="120">
          <template #default="scope">
            <el-tag
              :type="scope.row.userType === '管理员' ? 'warning' : 'info'"
              class="status-tag"
              effect="light"
              round
            >
              {{ scope.row.userType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180" />
        <el-table-column prop="lastLoginTime" label="最后登录时间" min-width="180" />
        <el-table-column label="操作" width="160" align="center">
          <template #default="scope">
            <el-button
              link
              type="primary"
              style="font-weight: 600"
              @click="handleSetting(scope.row)"
            >
              设置
            </el-button>
            <!-- <el-button link type="danger" style="font-weight: 600" @click="handleDelete(scope.row)">
                            删除
                        </el-button> -->
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination-container">
      <span class="showing-text"> 共 {{ userTotal }} 条，10条/页 </span>
      <el-pagination
        background
        layout="prev, pager, next"
        v-model:current-page="currentPage"
        @current-change="handlePageChange"
        :total="userTotal"
        :page-size="10"
        class="custom-pagination"
      />
    </div>

    <!-- 设置弹窗 -->
    <el-dialog v-model="settingDialogVisible" title="辅助设置用户" width="400px" center>
      <el-form ref="settingFormRef" :model="settingForm" :rules="settingRules" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="settingForm.userName" disabled />
        </el-form-item>
        <el-form-item label="新密码" prop="password">
          <el-input v-model="settingForm.password" type="password" placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="settingForm.phone" placeholder="请输入手机号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="settingDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="settingSaving" @click="confirmSetting"
            >保存</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { apiUserinfoQuery } from '@/apis/setting.js'
import { apiUpdateUserInfo, apiGetUserEnums } from '@/apis/user.js'
import md5 from 'md5'
// ElMessageBox
import { ElMessage } from 'element-plus'

const currentPage = ref(1)
const userTotal = ref(0)
const userData = ref([])

const userTypeMap = ref({})

const fetchUserEnums = async () => {
  try {
    const res = await apiGetUserEnums()
    if (res?.data?.UserRole) {
      const map = {}
      res.data.UserRole.forEach((item) => {
        map[item.code] = item.name
      })
      userTypeMap.value = map
    }
  } catch (error) {
    console.error('获取枚举失败:', error)
  }
}

const formatTime = (time) => {
  if (!time) {
    return '-'
  }

  const date = new Date(time)
  if (Number.isNaN(date.getTime())) {
    return '-'
  }

  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${year}年${month}月${day}日 ${hours}:${minutes}`
}

const handlePageChange = (val) => {
  currentPage.value = val
  fetchUserData()
}

// ===== 辅助设置逻辑 =====
const settingDialogVisible = ref(false)
const settingSaving = ref(false)
const settingFormRef = ref(null)
const currentEditUser = ref(null)

const settingForm = reactive({
  password: '',
  phone: '',
  userName: '',
})

const settingRules = reactive({
  password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' },
  ],
})

const handleSetting = (row) => {
  currentEditUser.value = row
  settingForm.userName = row.userName
  settingForm.phone = row.userPhone || ''
  settingForm.password = ''
  settingDialogVisible.value = true
}

const confirmSetting = () => {
  if (!settingFormRef.value) return
  settingFormRef.value.validate(async (valid) => {
    if (valid) {
      settingSaving.value = true
      try {
        const payload = {
          userId: currentEditUser.value.userId,
          userName: settingForm.userName,
          userPwd: md5(settingForm.password),
          userPhone: settingForm.phone,
        }
        await apiUpdateUserInfo(payload)
        ElMessage.success('设置保存成功')
        settingDialogVisible.value = false
        fetchUserData() // 刷新列表看最新手机号
      } catch (error) {
        console.error('设置保存失败:', error)
        ElMessage.error(error.message || '设置保存失败')
      } finally {
        settingSaving.value = false
      }
    }
  })
}
// ======================

// const handleDelete = async () => {
//     try {
//         await ElMessageBox.confirm('确定要删除该用户吗?', '提示', {
//             confirmButtonText: '确定',
//             cancelButtonText: '取消',
//             type: 'warning',
//         })

//         // 调用后端接口完成删除逻辑
//         // 示例: await apiDeleteUser({ userId: row.userId })

//         ElMessage.success('用户删除成功')
//         await fetchUserData()
//     } catch (error) {
//         if (error !== 'cancel') {
//             console.error('删除用户失败:', error)
//             ElMessage.error(error.message || '用户删除失败')
//         }
//     }
// }

const fetchUserData = async () => {
  try {
    const userId = Number(localStorage.getItem('userId'))
    const payload = { userId, page: currentPage.value }
    const res = await apiUserinfoQuery(payload)
    if (res && res.data) {
      const list = Array.isArray(res.data) ? res.data : res.data.list || []
      userData.value = list.map((item) => ({
        ...item,
        userType: userTypeMap.value[item.userType] || item.userType,
        createTime: formatTime(item.createTime),
        lastLoginTime: formatTime(item.lastLoginTime),
      }))
      userTotal.value =
        res.data.total ?? res.pagination?.total ?? res.total ?? userData.value.length
    } else {
      userData.value = []
      userTotal.value = 0
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
    ElMessage.error(error.message || '获取用户信息失败')
  }
}

onMounted(async () => {
  await fetchUserEnums()
  fetchUserData()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.title-section h2 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 800;
  color: #0f172a;
}

.title-section p {
  margin: 0;
  color: #94a3b8;
  font-weight: 500;
  font-size: 14px;
}

.table-container {
  margin-bottom: 24px;
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}

.status-tag {
  border: none;
  font-weight: 700;
  padding: 0 16px;
  height: 28px;
  line-height: 28px;
}

.status-tag.el-tag--warning {
  background-color: #fef3c7;
  color: #d97706;
}

.status-tag.el-tag--info {
  background-color: #f1f5f9;
  color: #64748b;
}

.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 32px;
}

.showing-text {
  color: #64748b;
  font-size: 14px;
  font-weight: 700;
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background-color: #4f46e5;
}

:deep(.el-pagination.is-background .btn-next),
:deep(.el-pagination.is-background .btn-prev) {
  background-color: #94a3b8;
  color: white;
  border-radius: 4px;
  padding: 0 16px;
  font-weight: 600;
}

:deep(.el-pagination.is-background .btn-next) {
  background-color: #4f46e5;
}

:deep(.el-table__row) {
  transition: all 0.3s ease;
}

:deep(.el-table__row:hover),
:deep(.el-table__row.is-active-row) {
  background-color: #f8fafc !important;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  transform: translateY(-2px);
  z-index: 1;
  position: relative;
  border-radius: 8px;
}

@media screen and (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .table-container {
    overflow-x: auto;
  }

  .pagination-container {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
