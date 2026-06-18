import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  DollarSign, 
  MapPin, 
  FileText, 
  TrendingUp, 
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  Plane,
  UsersRound,
  Bus,
  Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, AlertDescription } from '@/components/ui/alert';
import apiService from '../utils/api';

const Dashboard = () => {
  // --- حالات البيانات ---
  const [stats, setStats] = useState({
    totalCustomers: 0,
    monthlyRevenue: 0,
    activeCampaigns: 0,
    pendingContracts: 0
  });
  
  const [groupsStats, setGroupsStats] = useState({
    totalGroups: 0,
    totalCapacity: 0,
    totalMembers: 0,
    availableSeats: 0,
    activeGroups: 0,
    fullGroups: 0,
    departedGroups: 0
  });
  
  const [recentGroups, setRecentGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- بيانات وهمية مؤقتة للأقسام الأخرى ---
  const recentActivities = [
    { id: 1, type: 'group', title: 'مجموعة جديدة - المجموعة الخامسة', description: 'تم إنشاء مجموعة جديدة للحملة الثالثة', time: 'منذ 5 دقائق', status: 'success' },
    { id: 2, type: 'contract', title: 'عقد جديد - أحمد محمد', description: 'تم إنشاء عقد حج جديد', time: 'منذ 15 دقيقة', status: 'success' },
  ];
  const upcomingTasks = [
    { id: 1, title: 'مراجعة التأشيرات المعلقة', dueDate: 'اليوم', priority: 'high' },
    { id: 2, title: 'إعداد تقرير المجموعات الشهري', dueDate: 'غداً', priority: 'medium' },
  ];

  // --- تحميل البيانات عند بدء تشغيل المكون ---
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // جلب جميع البيانات بشكل متزامن لتحسين الأداء
      const [
        groupsStatsData, 
        campaignStatsData, 
        contractStatsData,
        revenueData,
        groupsResponse
      ] = await Promise.all([
        apiService.getGroupsStats(),
        apiService.getCampaignStats(),
        apiService.getContractStats(),
        apiService.getMonthlyRevenue(),
        apiService.getGroups()
      ]);

      // تحديث حالة الإحصائيات الرئيسية ببيانات حقيقية
      setStats({
        totalCustomers: groupsStatsData?.totalMembers || 0,
        monthlyRevenue: revenueData?.monthly_revenue || 0,
        activeCampaigns: campaignStatsData?.active_campaigns || 0,
        pendingContracts: contractStatsData?.pending_contracts || 0,
      });

      setGroupsStats(groupsStatsData || {});
      
      const allGroupsArray = groupsResponse.groups;
      const sortedGroups = Array.isArray(allGroupsArray)
        ? allGroupsArray.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        : [];
      setRecentGroups(sortedGroups.slice(0, 5));
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('فشل في تحميل بيانات لوحة التحكم');
    } finally {
      setLoading(false);
    }
  };

  // --- دوال مساعدة (بدون تغيير) ---
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  const getPriorityText = (priority) => {
    switch (priority) {
      case 'high': return 'عالية';
      case 'medium': return 'متوسطة';
      case 'low': return 'منخفضة';
      default: return 'غير محدد';
    }
  };
  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning': return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">جاري تحميل لوحة التحكم...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div>
        <h1 className="text-3xl font-bold text-gray-900">لوحة التحكم</h1>
        <p className="text-gray-600">نظرة عامة على أداء النظام والإحصائيات</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي الحجاج</p>
                <p className="text-2xl font-bold text-blue-600">{stats.totalCustomers.toLocaleString()}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">الإيرادات الشهرية</p>
                <p className="text-2xl font-bold text-green-600">${stats.monthlyRevenue.toLocaleString()}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">الحملات النشطة</p>
                <p className="text-2xl font-bold text-purple-600">{stats.activeCampaigns}</p>
              </div>
              <MapPin className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">العقود المعلقة</p>
                <p className="text-2xl font-bold text-orange-600">{stats.pendingContracts}</p>
              </div>
              <FileText className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 space-x-reverse">
            <UsersRound className="h-5 w-5" />
            <span>إحصائيات المجموعات</span>
          </CardTitle>
          <CardDescription>نظرة عامة على حالة المجموعات في النظام</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{groupsStats.totalGroups || 0}</div>
              <div className="text-sm text-gray-600">إجمالي المجموعات</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{groupsStats.totalCapacity || 0}</div>
              <div className="text-sm text-gray-600">إجمالي السعة</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{groupsStats.totalMembers || 0}</div>
              <div className="text-sm text-gray-600">إجمالي الأعضاء</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{groupsStats.availableSeats || 0}</div>
              <div className="text-sm text-gray-600">المقاعد المتاحة</div>
            </div>
          </div>
          
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-3 border rounded-lg">
              <div className="text-lg font-semibold text-green-600">{groupsStats.activeGroups || 0}</div>
              <div className="text-xs text-gray-500">مجموعات نشطة</div>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <div className="text-lg font-semibold text-blue-600">{groupsStats.fullGroups || 0}</div>
              <div className="text-xs text-gray-500">مجموعات مكتملة</div>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <div className="text-lg font-semibold text-gray-600">{groupsStats.departedGroups || 0}</div>
              <div className="text-xs text-gray-500">مجموعات منطلقة</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>الأنشطة الحديثة</CardTitle>
            <CardDescription>آخر الأحداث في النظام</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 space-x-reverse">
                  <div className="flex-shrink-0">
                    {getStatusIcon(activity.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                    <p className="text-sm text-gray-500">{activity.description}</p>
                    <p className="text-xs text-gray-400">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Button variant="outline" className="w-full">
                عرض جميع الأنشطة
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>المهام القادمة</CardTitle>
            <CardDescription>المهام التي تحتاج إلى متابعة</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{task.title}</p>
                    <p className="text-xs text-gray-500">{task.dueDate}</p>
                  </div>
                  <Badge className={getPriorityColor(task.priority)}>
                    {getPriorityText(task.priority)}
                  </Badge>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Button variant="outline" className="w-full">
                عرض جميع المهام
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2 space-x-reverse">
                <Bus className="h-5 w-5" />
                <span>المجموعات الحديثة</span>
              </CardTitle>
              <CardDescription>آخر المجموعات التي تم إنشاؤها</CardDescription>
            </div>
            <Link to="/Trips/groups">
              <Button variant="outline">عرض جميع المجموعات</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {recentGroups.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <UsersRound className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>لا توجد مجموعات حديثة</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentGroups.map((group) => (
                <div key={group.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{group.name}</h4>
                    <Badge className="text-xs">
                      {group.status === 'active' ? 'نشطة' : 
                       group.status === 'full' ? 'مكتملة' : 'منطلقة'}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{group.campaign}</p>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>السعة: {group.capacity}</span>
                    <span>الأعضاء: {group.currentMembers}</span>
                  </div>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
                    <div 
                      className="bg-blue-600 h-1 rounded-full" 
                      style={{ width: `${(group.currentMembers / group.capacity) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>الإجراءات السريعة</CardTitle>
          <CardDescription>الوصول السريع للمهام الشائعة</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/Trips/groups">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <UsersRound className="h-6 w-6" />
                <span className="text-xs">إدارة المجموعات</span>
              </Button>
            </Link>
            <Link to="/customers">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <Users className="h-6 w-6" />
                <span className="text-xs">إدارة الحجاج</span>
              </Button>
            </Link>
            <Link to="/campaigns">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <MapPin className="h-6 w-6" />
                <span className="text-xs">إدارة الحملات</span>
              </Button>
            </Link>
            <Link to="/contracts">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <FileText className="h-6 w-6" />
                <span className="text-xs">إدارة العقود</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Dashboard;