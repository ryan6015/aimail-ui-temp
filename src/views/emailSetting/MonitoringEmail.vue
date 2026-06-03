<template>
  <div>
    <div class="page-header">
      <div class="title-section">
        <h2>监控邮箱</h2>
        <p>Monitor email list information</p>
      </div>
      <div class="actions">
        <el-button
          type="primary"
          round
          style="background-color: #4f46e5; border: none; font-weight: 600"
          @click="showAddDialog"
        >
          + 添加邮箱
        </el-button>
      </div>
    </div>

    <!-- 知识库状态大盘 (Task 5.2) -->
    <el-card
      class="kb-status-card"
      shadow="never"
      style="
        margin-bottom: 24px;
        border-radius: 16px;
        border: 1px solid #f1f5f9;
        background: #f8fafc;
      "
    >
      <div style="display: flex; justify-content: space-between; align-items: center">
        <div style="display: flex; align-items: center; gap: 12px">
          <el-icon :size="24" color="#4f46e5">
            <Connection />
          </el-icon>
          <span style="font-size: 16px; font-weight: 700; color: #0f172a">邮件知识库集成</span>
          <el-tag v-if="kbBound" type="success" effect="light" round class="status-tag"
            >已连接</el-tag
          >
          <el-tag v-else type="info" effect="light" round class="status-tag">未就绪</el-tag>
          <span style="font-size: 13px; color: #64748b"
            >集成后，处理完的邮件将自动同步至您的专属知识库。</span
          >
        </div>
        <div>
          <el-button
            v-if="!kbBound"
            type="primary"
            size="small"
            @click="handleManualProvision"
            :loading="isProvisioning"
            round
          >
            手动激活知识库
          </el-button>
          <el-button
            v-else
            link
            type="primary"
            @click="handleGoToKnowledgeBase"
            style="font-weight: 600"
          >
            立即访问
            <el-icon>
              <ArrowRight />
            </el-icon>
          </el-button>
        </div>
      </div>
    </el-card>

    <div class="table-container">
      <el-table
        :data="tableData"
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
        <el-table-column type="index" label="序号" width="80" align="center" />
        <el-table-column prop="email" label="邮箱地址" min-width="180" />
        <el-table-column prop="imapHost" label="IMAP主机" min-width="150" />
        <el-table-column prop="smtpHost" label="SMTP主机" min-width="150" />
        <el-table-column prop="smtpPort" label="SMTP端口" min-width="100" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === '正常' ? 'success' : 'danger'"
              class="status-tag"
              effect="light"
              round
            >
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="知识库同步" width="180" align="center">
          <template #default="scope">
            <template v-if="scope.row.syncStatus === 'syncing'">
              <el-button link type="primary" loading>同步中...</el-button>
            </template>
            <template v-else-if="scope.row.syncStatus === 'success'">
              <el-tag type="success" size="small" effect="plain">同步成功</el-tag>
            </template>
            <template v-else-if="scope.row.syncStatus === 'failed'">
              <el-button link type="danger" @click="handleSyncHistory(scope.row)">
                同步失败,重试
              </el-button>
            </template>
            <template v-else>
              <el-button
                link
                type="primary"
                style="font-weight: 600"
                @click="handleSyncHistory(scope.row)"
              >
                同步历史邮件
              </el-button>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center">
          <template #default="scope">
            <el-button
              link
              type="primary"
              style="color: #4f46e5; font-weight: 600"
              @click="handleEdit(scope.row)"
              >编辑</el-button
            >
            <el-button link type="danger" style="font-weight: 600" @click="handleDelete(scope.row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination-container">
      <span class="showing-text"> 共 {{ emailTotal }} 条，10条/页 </span>
      <el-pagination
        background
        layout="prev, pager, next"
        v-model:current-page="currentPage"
        @current-change="handlePageChange"
        :total="emailTotal"
        :page-size="10"
        class="custom-pagination"
      />
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑邮箱' : '添加邮箱'"
      width="500px"
      center
    >
      <el-form
        ref="emailFormRef"
        :model="formData"
        :rules="emailFormRules"
        label-width="110px"
        style="margin-top: 16px"
      >
        <el-form-item label="邮箱地址" prop="email" required>
          <el-input v-model="formData.email" placeholder="" />
        </el-form-item>
        <el-form-item label="SMTP密码" prop="password" required>
          <el-input
            v-model="formData.password"
            placeholder="请每次新增或编辑时查看一次最新的SMTP密码并输入"
            type="password"
            show-password
          />
        </el-form-item>
        <el-form-item label="IMAP主机" prop="imapHost" required>
          <el-input v-model="formData.imapHost" placeholder="imap.sina.com" />
        </el-form-item>
        <el-form-item label="SMTP主机" prop="smtpHost" required>
          <el-input v-model="formData.smtpHost" placeholder="smtp.sina.com" />
        </el-form-item>
        <el-form-item label="SMTP端口" prop="smtpPort" required>
          <el-input v-model="formData.smtpPort" placeholder="465" />
        </el-form-item>
        <el-form-item label="状态" prop="status" required>
          <el-select v-model="formData.status" placeholder="启用" style="width: 100%">
            <el-option label="启用" value="1" />
            <el-option label="停用" value="0" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button
            type="primary"
            @click="submitForm"
            style="background-color: #4ba6fd; border: none"
            >确定</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { apiAddConfig, apiQueryConfig, apiDeleteConfig, apiEditConfig } from '@/apis/setting.js'
import {
  apiGetWeknoraStatus,
  apiProvisionWeknora,
  apiSyncWeknoraHistory,
  apiGetSsoLink,
} from '@/apis/weknora.js'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Connection, ArrowRight } from '@element-plus/icons-vue'

const currentPage = ref(1)
const emailTotal = ref(0)
const tableData = ref([])
const kbBound = ref(false)
const isProvisioning = ref(false)
let statusTimer = null

const handlePageChange = (val) => {
  currentPage.value = val
  fetchMonitoringEmails()
}

const dialogVisible = ref(false)
const isEdit = ref(false)
const emailFormRef = ref(null)

const formData = ref({
  email: '',
  password: '',
  imapHost: '',
  smtpHost: '',
  smtpPort: '',
  status: '1',
})

const emailFormRules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] },
  ],
  password: [{ required: true, message: '请输入SMTP密码', trigger: 'blur' }],
  imapHost: [{ required: true, message: '请输入IMAP主机', trigger: 'blur' }],
  smtpHost: [{ required: true, message: '请输入SMTP主机', trigger: 'blur' }],
  smtpPort: [{ required: true, message: '请输入SMTP端口', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
}

const showAddDialog = () => {
  isEdit.value = false
  formData.value = {
    email: '',
    password: '',
    imapHost: '',
    smtpHost: '',
    smtpPort: '',
    status: '1',
  }
  dialogVisible.value = true
  nextTick(() => {
    if (emailFormRef.value) {
      emailFormRef.value.clearValidate()
    }
  })
}

const submitForm = async () => {
  if (!emailFormRef.value) return
  await emailFormRef.value.validate(async (valid) => {
    if (valid) {
      const payload = {
        module: 'monitored_email',
        params: {
          userId: Number(localStorage.getItem('userId')),
          update_data: {
            email_address: formData.value.email,
            imap_host: formData.value.imapHost,
            smtp_host: formData.value.smtpHost,
            smtp_port: Number(formData.value.smtpPort) || 465,
            smtp_password: formData.value.password,
            max_size_mb: 10,
            status: Number(formData.value.status),
          },
        },
      }

      if (isEdit.value) {
        payload.params.where = {
          email_address: formData.value.email,
        }
      }

      try {
        if (isEdit.value) {
          await apiEditConfig(payload)
          ElMessage.success('配置修改成功')
        } else {
          await apiAddConfig(payload)
          ElMessage.success('配置添加成功')
        }
        dialogVisible.value = false
        await fetchMonitoringEmails()
      } catch (error) {
        console.error(error)
        ElMessage.error(error.message || (isEdit.value ? '配置修改失败' : '配置添加失败'))
      }
    }
  })
}

const handleEdit = (row) => {
  formData.value = {
    email: row.email,
    password: row.password || '',
    imapHost: row.imapHost,
    smtpHost: row.smtpHost,
    smtpPort: row.smtpPort,
    status: row.status === '正常' ? '1' : '0',
  }
  isEdit.value = true
  dialogVisible.value = true
  nextTick(() => {
    if (emailFormRef.value) {
      emailFormRef.value.clearValidate()
    }
  })
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该配置吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    const payload = {
      module: 'monitored_email',
      params: {
        userId: Number(localStorage.getItem('userId')),
        where: {
          email_address: row.email,
        },
      },
    }
    await apiDeleteConfig(payload)
    ElMessage.success('配置删除成功')
    await fetchMonitoringEmails()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除配置失败:', error)
      ElMessage.error(error.message || '配置删除失败')
    }
  }
}

const fetchMonitoringEmails = async () => {
  try {
    const userId = Number(localStorage.getItem('userId'))
    const payload = {
      module: 'monitored_email',
      params: {
        userId: userId,
        page: currentPage.value,
      },
    }
    const res = await apiQueryConfig(payload)
    if (res && Array.isArray(res.data)) {
      tableData.value = res.data.map((item) => ({
        id: item.id,
        email: item.email_address || item.email,
        imapHost: item.imap_host || item.imapHost,
        smtpHost: item.smtp_host || item.smtpHost,
        smtpPort: item.smtp_port || item.smtpPort,
        status: item.status === 1 ? '正常' : '停用',
        syncStatus: item.sync_status || 'none',
      }))
      emailTotal.value = res.pagination?.total || res.data.length
    } else {
      tableData.value = []
      emailTotal.value = 0
    }
  } catch (error) {
    console.error('获取监控邮箱列表失败:', error)
    // 静默处理轮询中的错误，避免干扰用户
  }
}

const checkKBStatus = async () => {
  try {
    const res = await apiGetWeknoraStatus()
    if (res && res.data) {
      kbBound.value = !!res.data.is_bound
    }
  } catch (e) {
    console.error('Check KB Status Error:', e)
  }
}

const handleManualProvision = async () => {
  isProvisioning.value = true
  try {
    await apiProvisionWeknora()
    ElMessage.success('知识库激活请求已发送，请稍后刷新')
    await checkKBStatus()
  } catch (e) {
    ElMessage.error('激活失败: ' + (e.message || '未知错误'))
  } finally {
    isProvisioning.value = false
  }
}

const handleGoToKnowledgeBase = async () => {
  const ssoWin = window.open('about:blank', '_blank')
  try {
    const res = await apiGetSsoLink()
    if (res && res.data && res.data.url) {
      ssoWin.location.href = res.data.url
    } else {
      throw new Error('未能生成有效的访问链接')
    }
  } catch (error) {
    ssoWin.close()
    ElMessage.error('访问失败: ' + (error.message || '知识库尚未就绪'))
  }
}

const handleSyncHistory = async (row) => {
  try {
    await ElMessageBox.confirm(
      '同步历史邮件可能需要几分钟时间（取决于邮件数量），确定开始吗？',
      '同步确认',
    )
    await apiSyncWeknoraHistory(row.id)
    ElMessage.success('同步任务已启动')
    await fetchMonitoringEmails()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('同步启动失败: ' + (e.message || '未知错误'))
    }
  }
}

onMounted(() => {
  fetchMonitoringEmails()
  checkKBStatus()
  statusTimer = setInterval(() => {
    fetchMonitoringEmails()
    checkKBStatus()
  }, 5000)
})

onUnmounted(() => {
  if (statusTimer) clearInterval(statusTimer)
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

.actions {
  display: flex;
  align-items: center;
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

.status-tag.el-tag--success {
  background-color: #dcfce7;
  color: #22c55e;
}

.status-tag.el-tag--danger {
  background-color: #fee2e2;
  color: #ef4444;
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

:deep(.el-input__inner) {
  font-weight: normal !important;
}

:deep(.el-form-item__label::before) {
  color: #ef4444 !important;
}

:deep(.el-dialog__header) {
  border-bottom: 1px solid #f0f0f0;
  margin-right: 0;
  padding-bottom: 16px;
}

:deep(.el-dialog__title) {
  font-weight: bold;
  color: #333;
}

:deep(.el-dialog__footer) {
  border-top: 1px solid #f0f0f0;
  padding-top: 16px;
  margin-top: 10px;
}

@media screen and (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .actions {
    width: 100%;
    flex-wrap: wrap;
  }
}
</style>
