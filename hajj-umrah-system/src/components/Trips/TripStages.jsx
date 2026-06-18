// src/components/Trips/TripStages.jsx

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import apiService from '../../utils/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Clock, CheckCircle, AlertCircle, Loader2, PlusCircle, Edit, Trash2, ArrowRight } from 'lucide-react';
import { toast } from "sonner";

const TripStages = () => {
  const { tripId } = useParams(); 
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for Create/Edit dialog
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [stageData, setStageData] = useState({});
  const [editingStage, setEditingStage] = useState(null);

  // State for Delete confirmation
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [stageToDelete, setStageToDelete] = useState(null);

  const fetchStages = async () => {
    if (!tripId) return;
    try {
      // No setLoading(true) here to avoid flicker on refresh
      const data = await apiService.getTripStages(tripId);
      setStages(data);
      setError(null);
    } catch (err) {
      setError('فشل في تحميل مراحل الرحلة. يرجى المحاولة مرة أخرى.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStages();
  }, [tripId]);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setStageData(prev => ({ ...prev, [id]: value }));
  };

  const handleStatusChange = (value) => {
    setStageData(prev => ({ ...prev, status: value }));
  };

  const handleCreateClick = () => {
    setEditingStage(null);
    setStageData({ name: '', description: '', date: '', time: '', status: 'pending' });
    setIsDialogOpen(true);
  };

  const handleEditClick = (stage) => {
    setEditingStage(stage);
    setStageData({ ...stage, time: stage.time || '' });
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (stage) => {
    setStageToDelete(stage);
    setIsAlertOpen(true);
  };

  const confirmDelete = async () => {
    if (!stageToDelete) return;
    try {
      await apiService.deleteTripStage(stageToDelete.id);
      toast.success("تم حذف المرحلة بنجاح!");
      fetchStages(); // Refresh list after deleting
    } catch (error) {
      toast.error("حدث خطأ أثناء حذف المرحلة.");
    } finally {
      setIsAlertOpen(false);
      setStageToDelete(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stageData.name || !stageData.date || !stageData.time) {
      toast.error("يرجى ملء حقول الاسم والتاريخ والوقت.");
      return;
    }
    
    const apiCall = editingStage 
      ? apiService.updateTripStage(editingStage.id, stageData)
      : apiService.createTripStage(tripId, stageData);

    try {
      await apiCall;
      toast.success(editingStage ? "تم تحديث المرحلة بنجاح!" : "تم إنشاء المرحلة بنجاح!");
      setIsDialogOpen(false);
      fetchStages(); // Refresh list after create/update
    } catch (error) {
      toast.error(editingStage ? "فشل تحديث المرحلة." : "فشل إنشاء المرحلة.");
      console.error(error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'in-progress': return <Clock className="h-5 w-5 text-blue-600" />;
      case 'pending': return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      default: return <MapPin className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      completed: 'مكتملة',
      'in-progress': 'جارية',
      pending: 'معلقة',
      cancelled: 'ملغاة'
    };
    return statusMap[status] || 'غير معروف';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mr-4 text-lg">جاري تحميل البيانات...</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-600 bg-red-100 p-4 rounded-md">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">مراحل الرحلة (ID: {tripId})</h1>
          <p className="text-gray-600">عرض وإنشاء وتعديل مراحل الرحلة.</p>
        </div>
        <div className="flex gap-2">
            <Link to="/trips/management">
                <Button variant="outline">
                    <ArrowRight className="ml-2 h-4 w-4" />
                    العودة للإدارة
                </Button>
            </Link>
            <Button onClick={handleCreateClick}>
                <PlusCircle className="ml-2 h-4 w-4" />
                إضافة مرحلة جديدة
            </Button>
        </div>
      </div>
      
      {/* Dialog for Create/Edit a Stage */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingStage ? 'تعديل مرحلة' : 'مرحلة جديدة'}</DialogTitle>
              <DialogDescription>
                {editingStage ? 'قم بتحديث تفاصيل المرحلة هنا.' : 'أدخل تفاصيل المرحلة الجديدة هنا.'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">الاسم</Label>
                  <Input id="name" value={stageData.name || ''} onChange={handleInputChange} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">الوصف</Label>
                  <Textarea id="description" value={stageData.description || ''} onChange={handleInputChange} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="date" className="text-right">التاريخ</Label>
                  <Input id="date" type="date" value={stageData.date || ''} onChange={handleInputChange} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="time" className="text-right">الوقت</Label>
                  <Input id="time" type="time" value={stageData.time || ''} onChange={handleInputChange} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="status" className="text-right">الحالة</Label>
                    <Select onValueChange={handleStatusChange} value={stageData.status || 'pending'}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="اختر الحالة" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="pending">معلقة</SelectItem>
                            <SelectItem value="in-progress">جارية</SelectItem>
                            <SelectItem value="completed">مكتملة</SelectItem>
                            <SelectItem value="cancelled">ملغاة</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">{editingStage ? 'حفظ التعديلات' : 'إنشاء المرحلة'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
      </Dialog>

      {/* Alert Dialog for Delete Confirmation */}
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد تمامًا؟</AlertDialogTitle>
            <AlertDialogDescription>
                هذا الإجراء لا يمكن التراجع عنه. سيؤدي هذا إلى حذف المرحلة بشكل دائم من قاعدة البيانات.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>نعم، حذف</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stages.length > 0 ? (
          stages.map((stage) => (
            <Card key={stage.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 space-x-reverse">
                    {getStatusIcon(stage.status)}
                    <CardTitle className="text-lg">{stage.name}</CardTitle>
                  </div>
                  <Badge className={getStatusColor(stage.status)}>
                    {getStatusText(stage.status)}
                  </Badge>
                </div>
                <CardDescription>{stage.description || 'لا يوجد وصف.'}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="flex items-center space-x-4 space-x-reverse text-sm text-gray-600">
                  <span>التاريخ: {stage.date}</span>
                  <span>الوقت: {stage.time}</span>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4 flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEditClick(stage)}>
                  <Edit className="ml-2 h-4 w-4" /> تعديل
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDeleteClick(stage)}>
                  <Trash2 className="ml-2 h-4 w-4" /> حذف
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center text-gray-500 bg-gray-50 p-8 rounded-md">
            <p className='font-semibold text-lg'>لا توجد مراحل لهذه الرحلة حتى الآن.</p>
            <p className="text-sm mt-2">انقر على زر "إضافة مرحلة جديدة" لبدء إضافة المراحل.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TripStages;