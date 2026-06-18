import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import apiService from '../../utils/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [allRoles, setAllRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role_ids: []
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersData, rolesData] = await Promise.all([
        apiService.getUsers(),
        apiService.getRoles()
      ]);
      setUsers(usersData);
      setAllRoles(rolesData);
    } catch (error) {
      toast.error('فشل في جلب البيانات: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setFormData({ username: '', email: '', password: '', role_ids: [] });
    setEditingUser(null);
  };

  const handleEditClick = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: '',
      is_active: user.is_active,
      role_ids: user.roles.map(role => role.id)
    });
    setIsDialogOpen(true);
  };
  
  const handleRoleChange = (roleId) => {
    setFormData(prev => {
      const newRoleIds = new Set(prev.role_ids);
      if (newRoleIds.has(roleId)) {
        newRoleIds.delete(roleId);
      } else {
        newRoleIds.add(roleId);
      }
      return { ...prev, role_ids: Array.from(newRoleIds) };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const dataToSend = { ...formData };
    if (!dataToSend.password) delete dataToSend.password;

    try {
      if (editingUser) {
        await apiService.updateUser(editingUser.id, dataToSend);
        toast.success('تم تحديث المستخدم بنجاح');
      } else {
        await apiService.createUser(dataToSend);
        toast.success('تم إضافة المستخدم بنجاح');
      }
      setIsDialogOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error('فشل في حفظ المستخدم: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
      try {
        await apiService.deleteUser(userId);
        toast.success('تم حذف المستخدم بنجاح');
        fetchData();
      } catch (error) {
        toast.error('فشل في حذف المستخدم: ' + error.message);
      }
    }
  };

  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">إدارة المستخدمين</h1>
        <Dialog open={isDialogOpen} onOpenChange={(isOpen) => { if (!isOpen) resetForm(); setIsDialogOpen(isOpen); }}>
          <DialogTrigger asChild><Button onClick={() => setIsDialogOpen(true)}><Plus className="mr-2 h-4 w-4" /> إضافة مستخدم</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editingUser ? 'تعديل مستخدم' : 'إضافة مستخدم جديد'}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input placeholder="اسم المستخدم" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} required />
              <Input type="email" placeholder="البريد الإلكتروني" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
              <Input type="password" placeholder={editingUser ? "اترك فارغاً لعدم التغيير" : "كلمة المرور"} value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required={!editingUser} />
              
              <div>
                <Label>الأدوار</Label>
                <div className="grid grid-cols-2 gap-2 p-2 border rounded-md">
                  {allRoles.map(role => (
                    <div key={role.id} className="flex items-center space-x-2 space-x-reverse">
                       <Checkbox id={`role-${role.id}`} checked={formData.role_ids.includes(role.id)} onCheckedChange={() => handleRoleChange(role.id)} />
                       <Label htmlFor={`role-${role.id}`} className="cursor-pointer">{role.name}</Label>
                    </div>
                  ))}
                </div>
              </div>

              {editingUser && (
                <div className="flex items-center space-x-2">
                   <Checkbox id="is_active" checked={formData.is_active} onCheckedChange={(checked) => setFormData({...formData, is_active: checked})} />
                   <Label htmlFor="is_active">نشط</Label>
                </div>
              )}
              <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button><Button type="submit" disabled={loading}>{loading ? 'جاري الحفظ...' : 'حفظ'}</Button></div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>اسم المستخدم</TableHead><TableHead>البريد</TableHead><TableHead>الأدوار</TableHead><TableHead>الحالة</TableHead><TableHead>الإجراءات</TableHead></TableRow></TableHeader>
            <TableBody>
              {loading ? (<TableRow><TableCell colSpan="5" className="text-center">جاري التحميل...</TableCell></TableRow>) : 
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell className="flex flex-wrap gap-1">{user.roles.map(r => <Badge key={r.id} variant="outline">{r.name}</Badge>)}</TableCell>
                  <TableCell><Badge variant={user.is_active ? 'default' : 'secondary'}>{user.is_active ? 'نشط' : 'غير نشط'}</Badge></TableCell>
                  <TableCell className="space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleEditClick(user)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="outline" size="sm" className="text-red-600" onClick={() => handleDeleteUser(user.id)}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
export default UserManagement