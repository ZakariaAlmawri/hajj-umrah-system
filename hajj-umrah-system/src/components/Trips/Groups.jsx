import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'; // <-- تم إضافة هذا
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { UsersRound, Plus, Edit, Trash2, Users, Bus, Loader2, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import apiService from '../../utils/api';

const Groups = () => {
  const navigate = useNavigate(); // <-- تم إضافة هذا

  // --- حالات البيانات ---
  const [groups, setGroups] = useState([])
  const [campaigns, setCampaigns] = useState([])
  const [transportations, setTransportations] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // --- حالات النماذج ---
  const [newGroup, setNewGroup] = useState({
    name: '',
    campaign_id: '',
    capacity: '',
    transportation_id: '',
    supervisor_id: '',
    departureDate: ''
  })

  const [editingGroup, setEditingGroup] = useState(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  // --- تحميل البيانات عند بدء تشغيل المكون ---
  useEffect(() => {
    fetchInitialData()
  }, [])

  const fetchInitialData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // تحميل جميع البيانات المطلوبة بشكل متوازي
      const [groupsData, campaignsData, transportationsData, usersData] = await Promise.all([
        apiService.getGroups(),
        apiService.getCampaigns(),
        apiService.getTransportations(),
        apiService.getUsers()
      ])
      console.log('API Response for Campaigns:', campaignsData); 
      console.log('API Response for Groups:', groupsData); 

      setGroups(groupsData.groups || []);
      setCampaigns(campaignsData.campaigns || []);
      setTransportations(transportationsData.transportations || []);
      setUsers(usersData || []);
      
      
    } catch (err) {
      console.error('Error fetching data:', err)
      setError('فشل في تحميل البيانات. يرجى المحاولة مرة أخرى.')
    } finally {
      setLoading(false)
    }
  }
  const handleManageMembers = (groupId) => {
    navigate(`/trips/groups/${groupId}/members`);
  }

  // --- دالة إضافة مجموعة جديدة ---
  const handleAddGroup = async () => {
    if (!newGroup.name || !newGroup.campaign_id || !newGroup.capacity) {
      setError('يرجى ملء جميع الحقول المطلوبة')
      return
    }

    try {
      setSubmitting(true)
      setError(null)
      
      const groupData = {
        name: newGroup.name,
        campaign_id: parseInt(newGroup.campaign_id),
        capacity: parseInt(newGroup.capacity),
        transportation_id: newGroup.transportation_id ? parseInt(newGroup.transportation_id) : null,
        supervisor_id: newGroup.supervisor_id ? parseInt(newGroup.supervisor_id) : null,
        departureDate: newGroup.departureDate || null
      }

      const createdGroup = await apiService.createGroup(groupData)
      
      // إضافة المجموعة الجديدة إلى القائمة
      setGroups(prevGroups => [...prevGroups, createdGroup])
      toast.success('تم إنشاء المجموعة بنجاح!');
      // إعادة تعيين النموذج وإغلاق الحوار
      setNewGroup({
        name: '', campaign_id: '', capacity: '', transportation_id: '',
        supervisor_id: '', departureDate: ''
      })
      setIsDialogOpen(false)
      
    } catch (err) {
      console.error('Error creating group:', err)
      toast.error('فشل في إنشاء المجموعة: ' + err.message);
    } finally {
      setSubmitting(false)
    }
  }

  // --- دالة تحديث مجموعة ---
  const handleUpdateGroup = async () => {
    if (!editingGroup || !editingGroup.name || !editingGroup.campaign_id || !editingGroup.capacity) {
      setError('يرجى ملء جميع الحقول المطلوبة')
      return
    }

    try {
      setSubmitting(true)
      setError(null)
      
      const groupData = {
        name: editingGroup.name,
        campaign_id: parseInt(editingGroup.campaign_id),
        capacity: parseInt(editingGroup.capacity),
        transportation_id: editingGroup.transportation_id ? parseInt(editingGroup.transportation_id) : null,
        supervisor_id: editingGroup.supervisor_id ? parseInt(editingGroup.supervisor_id) : null,
        departureDate: editingGroup.departureDate || null
      }

      const updatedGroup = await apiService.updateGroup(editingGroup.id, groupData)
      
      // تحديث المجموعة في القائمة
      setGroups(prevGroups => 
        prevGroups.map(group => 
          group.id === editingGroup.id ? updatedGroup : group
        )
      )
      toast.success('تم تحديث المجموعة بنجاح!');
      
      setEditingGroup(null)
      setIsEditDialogOpen(false)
      
    } catch (err) {
      console.error('Error updating group:', err)
      toast.error('فشل في تحديث المجموعة: ' + err.message);
    } finally {
      setSubmitting(false)
    }
  }

  // --- دالة حذف مجموعة ---
  const handleDeleteGroup = async (groupId) => {
    if (!confirm('هل أنت متأكد من حذف هذه المجموعة؟')) {
      return
    }

    try {
      setError(null)
      await apiService.deleteGroup(groupId)
      
      // إزالة المجموعة من القائمة
      setGroups(prevGroups => prevGroups.filter(group => group.id !== groupId))
      toast.success('تم حذف المجموعة بنجاح');
    } catch (err) {
      console.error('Error deleting group:', err)
      toast.error('فشل في حذف المجموعة: ' + err.message);
    }
  }

  // --- دالة فتح حوار التعديل ---
  const openEditDialog = (group) => {
    setEditingGroup({
      id: group.id,
      name: group.name,
      campaign_id: group.campaign_id,
      capacity: group.capacity,
      transportation_id: group.transportation_id || '',
      supervisor_id: group.supervisor_id || '',
      departureDate: group.departureDate || ''
    })
    setIsEditDialogOpen(true)
  }

  // --- دوال مساعدة ---
  const getOccupancyPercentage = (group) => {
    return Math.round((group.currentMembers / group.capacity) * 100)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'full': return 'bg-blue-100 text-blue-800'
      case 'departed': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'نشطة'
      case 'full': return 'مكتملة'
      case 'departed': return 'منطلقة'
      default: return 'غير محدد'
    }
  }

  // --- عرض شاشة التحميل ---
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">جاري تحميل البيانات...</p>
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900">تقسيم المجموعات</h1>
          <p className="text-gray-600">إدارة وتقسيم الحجاج إلى مجموعات</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center space-x-2 space-x-reverse">
              <Plus className="h-4 w-4" />
              <span>إنشاء مجموعة جديدة</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>إنشاء مجموعة جديدة</DialogTitle>
              <DialogDescription>أدخل بيانات المجموعة والمشرف عليها</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="groupName">اسم المجموعة *</Label>
                  <Input
                    id="groupName"
                    value={newGroup.name}
                    onChange={(e) => setNewGroup({...newGroup, name: e.target.value})}
                    placeholder="مثل: المجموعة الثالثة - حافلة رقم 3"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="campaign">الحملة *</Label>
                  <Select value={newGroup.campaign_id} onValueChange={(value) => setNewGroup({...newGroup, campaign_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الحملة" />
                    </SelectTrigger>
                    <SelectContent>
                      {campaigns.map((campaign) => (
                        <SelectItem key={campaign.id} value={campaign.id.toString()}>
                          {campaign.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="capacity">السعة *</Label>
                  <Input
                    id="capacity"
                    type="number"
                    value={newGroup.capacity}
                    onChange={(e) => setNewGroup({...newGroup, capacity: e.target.value})}
                    placeholder="45"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="transportation">الحافلة</Label>
                  <Select value={newGroup.transportation_id} onValueChange={(value) => setNewGroup({...newGroup, transportation_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الحافلة" />
                    </SelectTrigger>
                    <SelectContent>
                      {transportations.map((transport) => (
                        <SelectItem key={transport.id} value={transport.id.toString()}>
                          {transport.company_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="departureDate">تاريخ المغادرة</Label>
                  <Input
                    id="departureDate"
                    type="date"
                    value={newGroup.departureDate}
                    onChange={(e) => setNewGroup({...newGroup, departureDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="supervisor">المشرف</Label>
                <Select value={newGroup.supervisor_id} onValueChange={(value) => setNewGroup({...newGroup, supervisor_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المشرف" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.username}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end space-x-2 space-x-reverse">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={submitting}>
                  إلغاء
                </Button>
                <Button onClick={handleAddGroup} disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin ml-2" />
                      جاري الإنشاء...
                    </>
                  ) : (
                    'إنشاء المجموعة'
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* حوار التعديل */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تعديل المجموعة</DialogTitle>
            <DialogDescription>تحديث بيانات المجموعة</DialogDescription>
          </DialogHeader>
          {editingGroup && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editGroupName">اسم المجموعة *</Label>
                  <Input
                    id="editGroupName"
                    value={editingGroup.name}
                    onChange={(e) => setEditingGroup({...editingGroup, name: e.target.value})}
                    placeholder="مثل: المجموعة الثالثة - حافلة رقم 3"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editCampaign">الحملة *</Label>
                  <Select value={editingGroup.campaign_id.toString()} onValueChange={(value) => setEditingGroup({...editingGroup, campaign_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الحملة" />
                    </SelectTrigger>
                    <SelectContent>
                      {campaigns.map((campaign) => (
                        <SelectItem key={campaign.id} value={campaign.id.toString()}>
                          {campaign.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editCapacity">السعة *</Label>
                  <Input
                    id="editCapacity"
                    type="number"
                    value={editingGroup.capacity}
                    onChange={(e) => setEditingGroup({...editingGroup, capacity: e.target.value})}
                    placeholder="45"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editTransportation">الحافلة</Label>
                  <Select value={editingGroup.transportation_id.toString()} onValueChange={(value) => setEditingGroup({...editingGroup, transportation_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الحافلة" />
                    </SelectTrigger>
                    <SelectContent>
                      {transportations.map((transport) => (
                        <SelectItem key={transport.id} value={transport.id.toString()}>
                          {transport.company_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editDepartureDate">تاريخ المغادرة</Label>
                  <Input
                    id="editDepartureDate"
                    type="date"
                    value={editingGroup.departureDate}
                    onChange={(e) => setEditingGroup({...editingGroup, departureDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="editSupervisor">المشرف</Label>
                <Select value={editingGroup.supervisor_id.toString()} onValueChange={(value) => setEditingGroup({...editingGroup, supervisor_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر المشرف" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.username}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end space-x-2 space-x-reverse">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={submitting}>
                  إلغاء
                </Button>
                <Button onClick={handleUpdateGroup} disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin ml-2" />
                      جاري التحديث...
                    </>
                  ) : (
                    'تحديث المجموعة'
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {groups.map((group) => (
          <Card key={group.id} className="relative">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{group.name}</CardTitle>
                <Badge className={getStatusColor(group.status)}>
                  {getStatusText(group.status)}
                </Badge>
              </div>
              <CardDescription>{group.campaign}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Capacity Info */}
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{group.capacity}</div>
                    <div className="text-xs text-gray-500">السعة الكاملة</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">{group.currentMembers}</div>
                    <div className="text-xs text-gray-500">الأعضاء الحاليون</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600">
                      {group.capacity - group.currentMembers}
                    </div>
                    <div className="text-xs text-gray-500">المقاعد المتاحة</div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>نسبة الإشغال</span>
                    <span>{getOccupancyPercentage(group)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${getOccupancyPercentage(group)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Group Details */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Bus className="w-4 h-4 text-gray-500" />
                    <span>رقم الحافلة: {group.busNumber || 'غير محدد'}</span>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <Users className="w-4 h-4 text-gray-500" />
                    <span>المشرف: {group.supervisor || 'غير محدد'}</span>
                  </div>
                  <div className="text-gray-600">
                    <span>هاتف المشرف: {group.supervisorPhone || 'غير محدد'}</span>
                  </div>
                  <div className="text-gray-600">
                    <span>تاريخ المغادرة: {group.departureDate || 'غير محدد'}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 space-x-reverse pt-3">
                 
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleManageMembers(group.id)} // <-- أضف هذا السطر
                  >
                    إدارة الأعضاء
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(group)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleDeleteGroup(group.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Groups Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 space-x-reverse">
            <UsersRound className="h-5 w-5" />
            <span>جدول المجموعات</span>
          </CardTitle>
          <CardDescription>جميع المجموعات المسجلة</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم المجموعة</TableHead>
                <TableHead>الحملة</TableHead>
                <TableHead>السعة</TableHead>
                <TableHead>الأعضاء</TableHead>
                <TableHead>نسبة الإشغال</TableHead>
                <TableHead>المشرف</TableHead>
                <TableHead>تاريخ المغادرة</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groups.map((group) => (
                <TableRow key={group.id}>
                  <TableCell className="font-medium">{group.name}</TableCell>
                  <TableCell>{group.campaign}</TableCell>
                  <TableCell>{group.capacity}</TableCell>
                  <TableCell>{group.currentMembers}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${getOccupancyPercentage(group)}%` }}
                        ></div>
                      </div>
                      <span className="text-sm">{getOccupancyPercentage(group)}%</span>
                    </div>
                  </TableCell>
                  <TableCell>{group.supervisor || 'غير محدد'}</TableCell>
                  <TableCell>{group.departureDate || 'غير محدد'}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(group.status)}>
                      {getStatusText(group.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Button variant="outline" size="sm" title="تعديل المجموعة" onClick={() => openEditDialog(group)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleDeleteGroup(group.id)}
                        className="text-red-600 hover:text-red-700"
                        title="حذف المجموعة"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{groups.length}</div>
              <div className="text-sm text-gray-500">إجمالي المجموعات</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {groups.reduce((sum, g) => sum + g.capacity, 0)}
              </div>
              <div className="text-sm text-gray-500">إجمالي السعة</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {groups.reduce((sum, g) => sum + g.currentMembers, 0)}
              </div>
              <div className="text-sm text-gray-500">إجمالي الأعضاء</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {groups.reduce((sum, g) => sum + (g.capacity - g.currentMembers), 0)}
              </div>
              <div className="text-sm text-gray-500">المقاعد المتاحة</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Groups

