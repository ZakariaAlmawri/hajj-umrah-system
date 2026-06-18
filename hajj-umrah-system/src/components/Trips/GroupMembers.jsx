import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Users, Plus, Trash2, Search, Loader2, AlertCircle, ArrowLeft } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import apiService from '../../utils/api';

const GroupMembers = ({  groupName, onBack }) => {
  // --- حالات البيانات ---
  const { groupId } = useParams()
  const [members, setMembers] = useState([])
  const [customers, setCustomers] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // --- حالات النماذج ---
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState('')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  // --- تحميل البيانات عند بدء تشغيل المكون ---
  useEffect(() => {
    if (groupId) {
      fetchGroupMembers()
      fetchCustomers()
    }
  }, [groupId])

  const fetchGroupMembers = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const membersData = await apiService.getGroupMembers(groupId)
      setMembers(membersData)
      
    } catch (err) {
      console.error('Error fetching group members:', err)
      setError('فشل في تحميل أعضاء المجموعة: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomers = async () => {
    try {
      const customersData = await apiService.getCustomers()
      setCustomers(customersData)
    } catch (err) {
      console.error('Error fetching customers:', err)
    }
  }

// في ملف GroupMembers.jsx

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }

    try {
      setSearching(true)
      setError(null)
      
      // استقبل الكائن الكامل من الـ API
      const response = await apiService.searchCustomers(searchQuery)
      
      // --- التعديل هنا ---
      // استخرج مصفوفة العملاء من داخل الكائن باستخدام response.customers
      const customersList = response.customers || []
      
      // تصفية النتائج لإزالة الأعضاء الموجودين بالفعل في المجموعة
      const memberIds = members.map(member => member.id)
      const filteredResults = customersList.filter(customer => !memberIds.includes(customer.id))
      
      setSearchResults(filteredResults)
      
    } catch (err) {
      console.error('Error searching customers:', err)
      setError('فشل في البحث عن الحجاج: ' + err.message)
    } finally {
      setSearching(false)
    }
  }

  // --- دالة إضافة عضو إلى المجموعة ---
  const handleAddMember = async () => {
    if (!selectedCustomer) {
      setError('يرجى اختيار حاج لإضافته إلى المجموعة')
      return
    }

    try {
      setSubmitting(true)
      setError(null)
      
      await apiService.addMemberToGroup(groupId, { customer_id: parseInt(selectedCustomer) })
      
      // إعادة تحميل قائمة الأعضاء
      await fetchGroupMembers()
      
      // إعادة تعيين النموذج وإغلاق الحوار
      setSelectedCustomer('')
      setSearchQuery('')
      setSearchResults([])
      setIsAddDialogOpen(false)
      
    } catch (err) {
      console.error('Error adding member:', err)
      setError('فشل في إضافة العضو: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // --- دالة إزالة عضو من المجموعة ---
  const handleRemoveMember = async (customerId) => {
    if (!confirm('هل أنت متأكد من إزالة هذا العضو من المجموعة؟')) {
      return
    }

    try {
      setError(null)
      await apiService.removeMemberFromGroup(groupId, customerId)
      
      // إزالة العضو من القائمة
      setMembers(prevMembers => prevMembers.filter(member => member.id !== customerId))
      
    } catch (err) {
      console.error('Error removing member:', err)
      setError('فشل في إزالة العضو: ' + err.message)
    }
  }

  // --- عرض شاشة التحميل ---
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">جاري تحميل أعضاء المجموعة...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* عرض رسائل الخطأ */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 space-x-reverse">
          <Button variant="outline" onClick={onBack} className="flex items-center space-x-2 space-x-reverse">
            <ArrowLeft className="h-4 w-4" />
            <span>العودة</span>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">إدارة أعضاء المجموعة</h1>
            <p className="text-gray-600">{groupName}</p>
          </div>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center space-x-2 space-x-reverse">
              <Plus className="h-4 w-4" />
              <span>إضافة عضو جديد</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إضافة عضو جديد</DialogTitle>
              <DialogDescription>البحث عن حاج وإضافته إلى المجموعة</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* البحث عن الحجاج */}
              <div className="space-y-2">
                <Label htmlFor="searchQuery">البحث عن حاج</Label>
                <div className="flex space-x-2 space-x-reverse">
                  <Input
                    id="searchQuery"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث بالاسم أو رقم الهوية أو رقم الهاتف"
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                  <Button onClick={handleSearch} disabled={searching}>
                    {searching ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* نتائج البحث */}
              {searchResults.length > 0 && (
                <div className="space-y-2">
                  <Label>نتائج البحث</Label>
                  <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر حاج من نتائج البحث" />
                    </SelectTrigger>
                    <SelectContent>
                      {searchResults.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id.toString()}>
                          {customer.name} - {customer.national_id} - {customer.phone}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* رسالة عدم وجود نتائج */}
              {searchQuery && searchResults.length === 0 && !searching && (
                <div className="text-center py-4 text-gray-500">
                  لا توجد نتائج للبحث "{searchQuery}"
                </div>
              )}

              <div className="flex justify-end space-x-2 space-x-reverse">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={submitting}>
                  إلغاء
                </Button>
                <Button onClick={handleAddMember} disabled={submitting || !selectedCustomer}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin ml-2" />
                      جاري الإضافة...
                    </>
                  ) : (
                    'إضافة العضو'
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* إحصائيات المجموعة */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{members.length}</div>
              <div className="text-sm text-gray-500">إجمالي الأعضاء</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {members.filter(member => member.gender === 'male').length}
              </div>
              <div className="text-sm text-gray-500">الذكور</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-pink-600">
                {members.filter(member => member.gender === 'female').length}
              </div>
              <div className="text-sm text-gray-500">الإناث</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* جدول الأعضاء */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 space-x-reverse">
            <Users className="h-5 w-5" />
            <span>قائمة أعضاء المجموعة</span>
          </CardTitle>
          <CardDescription>جميع الحجاج المنضمين لهذه المجموعة</CardDescription>
        </CardHeader>
        <CardContent>
          {members.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>لا توجد أعضاء في هذه المجموعة بعد</p>
              <p className="text-sm">استخدم زر "إضافة عضو جديد" لإضافة حجاج إلى المجموعة</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الاسم</TableHead>
                  <TableHead>رقم الهوية</TableHead>
                  <TableHead>الهاتف</TableHead>
                  <TableHead>الجنس</TableHead>
                  <TableHead>العمر</TableHead>
                  <TableHead>تاريخ الانضمام</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">{member.name}</TableCell>
                    <TableCell>{member.national_id}</TableCell>
                    <TableCell>{member.phone}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        member.gender === 'male' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-pink-100 text-pink-800'
                      }`}>
                        {member.gender === 'male' ? 'ذكر' : 'أنثى'}
                      </span>
                    </TableCell>
                    <TableCell>{member.age || 'غير محدد'}</TableCell>
                    <TableCell>
                      {member.added_at ? new Date(member.added_at).toLocaleDateString('ar-SA') : 'غير محدد'}
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleRemoveMember(member.id)}
                        className="text-red-600 hover:text-red-700"
                        title="إزالة من المجموعة"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default GroupMembers

