import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog'
import { Badge } from '../ui/badge'
import { Textarea } from '../ui/textarea'
import { Alert, AlertDescription } from '../ui/alert'
import { Plus, Edit, Trash2, Search, Phone, Mail, MapPin, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import apiService from '../../utils/api'
import { useAuth } from '../../contexts/AuthContext'

const Agents = () => {
  const [agents, setAgents] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAgent, setEditingAgent] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    type: "internal",
    commission_rate: "",
    notes: "",
    is_active: true
  })

  const { user } = useAuth()

  const fetchAgents = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await apiService.getAgents()
      setAgents(data)
    } catch (error) {
      console.error("Error fetching agents:", error)
      setError('فشل في جلب بيانات الوكلاء: ' + error.message)
      toast.error("فشل في جلب بيانات الوكلاء")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAgents()
  }, [])

  const filteredAgents = agents.filter(agent =>
    agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (agent.email && agent.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    agent.phone.includes(searchTerm)
  )

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
      type: "internal",
      commission_rate: "",
      notes: "",
      is_active: true
    })
    setEditingAgent(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const agentData = {
        ...formData,
        commission_rate: formData.commission_rate ? parseFloat(formData.commission_rate) : 0
      }

      if (editingAgent) {
        await apiService.updateAgent(editingAgent.id, agentData)
        toast.success("تم تحديث الوكيل بنجاح")
      } else {
        await apiService.createAgent(agentData)
        toast.success("تم إضافة الوكيل بنجاح")
      }

      setIsDialogOpen(false)
      resetForm()
      fetchAgents()
    } catch (error) {
      console.error("Error saving agent:", error)
      toast.error("فشل في حفظ بيانات الوكيل: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (agent) => {
    setEditingAgent(agent)
    setFormData({
      name: agent.name,
      email: agent.email || "",
      phone: agent.phone,
      address: agent.address || "",
      type: agent.type,
      commission_rate: agent.commission_rate.toString(),
      notes: agent.notes || "",
      is_active: agent.is_active
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (agent) => {
    if (!window.confirm(`هل أنت متأكد من حذف الوكيل "${agent.name}"؟`)) {
      return
    }

    try {
      setLoading(true)
      await apiService.deleteAgent(agent.id)
      toast.success("تم حذف الوكيل بنجاح")
      fetchAgents()
    } catch (error) {
      console.error("Error deleting agent:", error)
      toast.error("فشل في حذف الوكيل: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  if (loading && agents.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري تحميل بيانات الوكلاء...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            إدارة الوكلاء
            {/* ======================= بداية الكود الذي تم تعديله ======================= */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="w-4 h-4 mr-2" />
                  إضافة وكيل جديد
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm h-[90vh] flex flex-col p-0">
                <DialogHeader className="p-6 pb-4 flex-shrink-0">
                  <DialogTitle>
                    {editingAgent ? "تعديل الوكيل" : "إضافة وكيل جديد"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingAgent ? "قم بتعديل بيانات الوكيل" : "أدخل بيانات الوكيل الجديد"}
                  </DialogDescription>
                </DialogHeader>

                <div className="flex-grow overflow-y-auto px-6">
                  <form id="agent-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">اسم الوكيل *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        placeholder="أدخل اسم الوكيل"
                        required
                        disabled={loading}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">البريد الإلكتروني</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        placeholder="أدخل البريد الإلكتروني"
                        disabled={loading}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone">رقم الهاتف *</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        placeholder="أدخل رقم الهاتف"
                        required
                        disabled={loading}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="type">نوع الوكيل *</Label>
                      <Select 
                        value={formData.type} 
                        onValueChange={(value) => handleInputChange("type", value)}
                        disabled={loading}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر نوع الوكيل" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="internal">داخلي</SelectItem>
                          <SelectItem value="external">خارجي</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="commission_rate">معدل العمولة (%)</Label>
                      <Input
                        id="commission_rate"
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={formData.commission_rate}
                        onChange={(e) => handleInputChange("commission_rate", e.target.value)}
                        placeholder="0.00"
                        disabled={loading}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="address">العنوان</Label>
                      <Textarea
                        id="address"
                        value={formData.address}
                        onChange={(e) => handleInputChange("address", e.target.value)}
                        placeholder="أدخل العنوان"
                        disabled={loading}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="notes">ملاحظات</Label>
                      <Textarea
                        id="notes"
                        value={formData.notes}
                        onChange={(e) => handleInputChange("notes", e.target.value)}
                        placeholder="أدخل أي ملاحظات"
                        disabled={loading}
                      />
                    </div>

                    {editingAgent && (
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="is_active"
                          className="h-4 w-4"
                          checked={formData.is_active}
                          onChange={(e) => handleInputChange("is_active", e.target.checked)}
                          disabled={loading}
                        />
                        <Label htmlFor="is_active" className="cursor-pointer">نشط</Label>
                      </div>
                    )}
                  </form>
                </div>
                
                <DialogFooter className="p-6 pt-4 border-t flex-shrink-0">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} disabled={loading}>
                    إلغاء
                  </Button>
                  <Button type="submit" form="agent-form" disabled={loading}>
                    {loading ? 'جاري الحفظ...' : (editingAgent ? "تحديث" : "إضافة")}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            {/* ======================= نهاية الكود الذي تم تعديله ======================= */}
          </CardTitle>
          <CardDescription>
            إدارة بيانات الوكلاء الداخليين والخارجيين
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="البحث في الوكلاء..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>النوع</TableHead>
                  <TableHead>الهاتف</TableHead>
                  <TableHead>البريد الإلكتروني</TableHead>
                  <TableHead>العمولة</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAgents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      {searchTerm ? "لا توجد نتائج للبحث" : "لا توجد وكلاء مسجلين"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAgents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell className="font-medium">{agent.name}</TableCell>
                      <TableCell>
                        <Badge variant={agent.type === 'internal' ? 'default' : 'secondary'}>
                          {agent.type === 'internal' ? 'داخلي' : 'خارجي'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Phone className="w-4 h-4 mr-1 text-gray-400" />
                          {agent.phone}
                        </div>
                      </TableCell>
                      <TableCell>
                        {agent.email ? (
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 mr-1 text-gray-400" />
                            {agent.email}
                          </div>
                        ) : (
                          <span className="text-gray-400">غير محدد</span>
                        )}
                      </TableCell>
                      <TableCell>{agent.commission_rate}%</TableCell>
                      <TableCell>
                        <Badge variant={agent.is_active ? 'default' : 'destructive'}>
                          {agent.is_active ? 'نشط' : 'غير نشط'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(agent)}
                            disabled={loading}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          {user?.user_type === 'admin' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(agent)}
                              disabled={loading}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Agents