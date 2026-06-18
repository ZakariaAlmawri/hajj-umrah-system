import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Users, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import apiService from '../../utils/api';

const RoleManagement = () => {
  const [roles, setRoles] = useState([]);
  const [allPermissions, setAllPermissions] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newRoleData, setNewRoleData] = useState({ name: '', description: '' });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [rolesData, permissionsData] = await Promise.all([
          apiService.getRoles(),
          apiService.getPermissions()
        ]);
        setRoles(rolesData);
        setAllPermissions(permissionsData);
      } catch (error) {
        toast.error('فشل في جلب البيانات: ' + error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSelectRole = async (role) => {
    setSelectedRole(role);
    try {
      const rolePermissions = await apiService.getRolePermissions(role.id);
      setSelectedPermissions(new Set(rolePermissions.map(p => p.id)));
    } catch (error) {
      toast.error('فشل في جلب صلاحيات الدور');
    }
  };

  const handlePermissionChange = (permissionId) => {
    setSelectedPermissions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(permissionId)) {
        newSet.delete(permissionId);
      } else {
        newSet.add(permissionId);
      }
      return newSet;
    });
  };

  const handleSaveChanges = async () => {
    if (!selectedRole) return;
    setLoading(true);
    try {
      await apiService.updateRolePermissions(selectedRole.id, {
        permission_ids: Array.from(selectedPermissions)
      });
      toast.success(`تم تحديث صلاحيات "${selectedRole.name}" بنجاح`);
    } catch (error) {
      toast.error('فشل في حفظ التغييرات: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = async () => {
    if (!newRoleData.name) {
      toast.error('اسم الدور مطلوب');
      return;
    }
    setLoading(true);
    try {
      await apiService.createRole(newRoleData);
      toast.success('تم إنشاء الدور بنجاح');
      setIsDialogOpen(false);
      setNewRoleData({ name: '', description: '' });
      // Refresh roles list
      const rolesData = await apiService.getRoles();
      setRoles(rolesData);
    } catch (error) {
       toast.error('فشل في إنشاء الدور: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">إدارة الأدوار والصلاحيات</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4"/>إضافة دور جديد</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>إنشاء دور جديد</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Input placeholder="اسم الدور (مثال: مشرف مبيعات)" value={newRoleData.name} onChange={e => setNewRoleData({...newRoleData, name: e.target.value})} />
              <Input placeholder="وصف الدور (اختياري)" value={newRoleData.description} onChange={e => setNewRoleData({...newRoleData, description: e.target.value})} />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button>
              <Button onClick={handleCreateRole} disabled={loading}>{loading ? 'جاري الإنشاء...' : 'إنشاء'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardHeader><CardTitle className="flex items-center"><Users className="ml-2"/>الأدوار</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {roles.map(role => (
                <Button key={role.id} variant={selectedRole?.id === role.id ? 'default' : 'outline'} className="w-full justify-start" onClick={() => handleSelectRole(role)}>
                  {role.name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center"><KeyRound className="ml-2"/>صلاحيات الدور المحدد</CardTitle>
            <CardDescription>{selectedRole ? `تعديل صلاحيات دور "${selectedRole.name}"` : 'الرجاء تحديد دور من القائمة لعرض صلاحياته.'}</CardDescription>
          </CardHeader>
          <CardContent>
            {selectedRole ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-96 overflow-y-auto p-2 border rounded-md">
                  {allPermissions.map(permission => (
                    <div key={permission.id} className="flex items-center space-x-2 space-x-reverse">
                      <Checkbox
                        id={`perm-${permission.id}`}
                        checked={selectedPermissions.has(permission.id)}
                        onCheckedChange={() => handlePermissionChange(permission.id)}
                      />
                      <Label htmlFor={`perm-${permission.id}`} className="cursor-pointer">{permission.name}</Label>
                    </div>
                  ))}
                </div>
                <Button onClick={handleSaveChanges} disabled={loading}>{loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}</Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RoleManagement;