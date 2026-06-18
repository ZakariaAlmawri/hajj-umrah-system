// src/components/Trips/TripPlanEditor.jsx

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import apiService from '../../utils/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, PlusCircle, Edit, Trash2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

const TripPlanEditor = () => {
  const { planId } = useParams();
  const [plan, setPlan] = useState(null);
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State for the create/edit stage dialog
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [stageData, setStageData] = useState({});
  const [editingStage, setEditingStage] = useState(null);

  const fetchPlanDetails = async () => {
    try {
      const data = await apiService.getTripPlanDetails(planId);
      setPlan(data);
      setStages(data.stages || []);
    } catch (error) {
      toast.error('فشل في تحميل تفاصيل الخطة.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlanDetails();
  }, [planId]);

  const handleOpenDialog = (stage = null) => {
    setEditingStage(stage);
    setStageData(stage ? { ...stage } : { name: '', day_offset: 0, default_time: '12:00' });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const apiCall = editingStage
      ? apiService.updatePlanStage(editingStage.id, stageData)
      : apiService.addStageToPlan(planId, stageData);
    
    try {
      await apiCall;
      toast.success(editingStage ? 'تم تحديث المرحلة بنجاح' : 'تمت إضافة المرحلة بنجاح');
      setIsDialogOpen(false);
      fetchPlanDetails(); // Refresh the list
    } catch (error) {
      toast.error('فشل في حفظ المرحلة.');
    }
  };

  const handleDeleteStage = async (stageId) => {
    if (!confirm('هل أنت متأكد من حذف هذه المرحلة من القالب؟')) return;
    try {
      await apiService.deletePlanStage(stageId);
      toast.success('تم حذف المرحلة بنجاح.');
      fetchPlanDetails(); // Refresh the list
    } catch (error) {
      toast.error('فشل في حذف المرحلة.');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{plan?.name}</h1>
          <p className="text-gray-600">تعديل مراحل القالب.</p>
        </div>
        <Link to="/trips/plans">
          <Button variant="outline"><ArrowRight className="ml-2 h-4 w-4" /> العودة لقائمة الخطط</Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>مراحل الخطة (القالب)</CardTitle>
          <Button onClick={() => handleOpenDialog()}><PlusCircle className="ml-2 h-4 w-4" /> إضافة مرحلة للقالب</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>اسم المرحلة</TableHead>
                <TableHead>اليوم (نسبةً لبداية الرحلة)</TableHead>
                <TableHead>الوقت الافتراضي</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stages.length > 0 ? stages.map((stage) => (
                <TableRow key={stage.id}>
                  <TableCell>{stage.name}</TableCell>
                  <TableCell>اليوم {stage.day_offset + 1}</TableCell>
                  <TableCell>{stage.default_time}</TableCell>
                  <TableCell className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleOpenDialog(stage)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDeleteStage(stage.id)}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan="4" className="h-24 text-center">لا توجد مراحل في هذا القالب بعد.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog for Add/Edit Stage */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingStage ? 'تعديل مرحلة القالب' : 'إضافة مرحلة جديدة للقالب'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <Label>اسم المرحلة</Label>
              <Input value={stageData.name || ''} onChange={(e) => setStageData({...stageData, name: e.target.value})} />
              <Label>اليوم (0 = يوم البداية)</Label>
              <Input type="number" value={stageData.day_offset || 0} onChange={(e) => setStageData({...stageData, day_offset: e.target.value})} />
              <Label>الوقت الافتراضي</Label>
              <Input type="time" value={stageData.default_time || '12:00'} onChange={(e) => setStageData({...stageData, default_time: e.target.value})} />
            </div>
            <DialogFooter>
              <Button type="submit">حفظ</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TripPlanEditor;