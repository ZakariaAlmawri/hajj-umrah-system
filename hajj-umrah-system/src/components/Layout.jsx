import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Toaster } from "@/components/ui/sonner";
import { 
  Menu, Home, Settings, Users, CreditCard, Package, FileText, 
  DollarSign, MapPin, BarChart3, LogOut, Building2, Hotel, Car, 
  UtensilsCrossed, Plus, Briefcase, UserCheck, Receipt, Send, 
  UsersRound, Route, Plane, KeyRound, FileBarChart, ClipboardList,FilePlus2
} from 'lucide-react';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, hasPermission } = useAuth();

  const handleLogout = () => {
    logout(); 
    navigate('/login');
  };

  const menuItems = [
    { title: 'لوحة التحكم', icon: Home, path: '/', permissions: [] },
    {
      title: 'إعدادات النظام',
      icon: Settings,
      permissions: ['manage_settings', 'manage_users', 'manage_roles'],
      submenu: [
        { title: 'معلومات الشركة', icon: Building2, path: '/settings/company', permissions: ['manage_settings'] },
        { title: 'إدارة المستخدمين', icon: Users, path: '/settings/users', permissions: ['manage_users'] },
        { title: 'إدارة الأدوار', icon: KeyRound, path: '/settings/roles', permissions: ['manage_roles'] }
      ]
    },
    {
      title: 'الخدمات والباقات',
      icon: Package,
      permissions: ['manage_services'],
      submenu: [
        { title: 'الفنادق', icon: Hotel, path: '/services/hotels', permissions: ['manage_services'] },
        { title: 'النقل', icon: Car, path: '/services/transportation', permissions: ['manage_services'] },
        { title: 'الإعاشة', icon: UtensilsCrossed, path: '/services/catering', permissions: ['manage_services'] },
        { title: 'خدمات أخرى', icon: Plus, path: '/services/other', permissions: ['manage_services'] },
        { title: 'الباقات المتكاملة', icon: Briefcase, path: '/services/packages', permissions: ['manage_services'] }
      ]
    },
    {
      title: 'إدارة الحملات',
      icon: MapPin,
      path: '/campaigns',
      permissions: ['manage_campaigns']
    },
    {
      title: 'العقود والعملاء',
      icon: FileText,
      permissions: ['manage_contracts', 'manage_customers'],
      submenu: [
        { title: 'العقود', icon: FileText, path: '/contracts', permissions: ['manage_contracts'] },
        { title: 'بيانات العملاء', icon: UserCheck, path: '/customers', permissions: ['manage_customers'] }
      ]
    },
    {
      title: 'العمليات المالية',
      icon: DollarSign,
      permissions: ['manage_financials'],
      submenu: [
        { title: 'سندات القبض', icon: Receipt, path: '/financial/receipts', permissions: ['manage_financials'] },
        { title: 'سندات الصرف', icon: Send, path: '/financial/payments', permissions: ['manage_financials'] },
        { title: 'الحسابات المالية', icon: CreditCard, path: '/settings/accounts', permissions: ['manage_financials'] }
      ]
    },
    {
      title: 'الوكلاء والموردين',
      icon: Users,
      permissions: ['manage_agents', 'manage_suppliers'],
      submenu: [
        { title: 'إدارة الوكلاء', icon: UserCheck, path: '/agents', permissions: ['manage_agents'] },
        { title: 'إدارة الموردين', icon: Building2, path: '/suppliers', permissions: ['manage_suppliers'] }
      ]
    },
    {
      title: 'الفواتير',
      icon: FileText,
      permissions: ['manage_invoices'],
      submenu: [
        { title: 'فواتير الوكلاء', icon: Receipt, path: '/invoices/agents', permissions: ['manage_invoices'] },
        { title: 'فواتير المشتريات', icon: Send, path: '/invoices/purchases', permissions: ['manage_invoices'] }
      ]
    },
    {
      title: 'إدارة الرحلات',
      icon: Route,
      permissions: ['manage_trips'],
      submenu: [
        // -->> إضافة جديدة <<--
        { title: 'إدارة الرحلات', icon: ClipboardList, path: '/trips/management', permissions: ['manage_trips'] },
        { title: 'خطط الرحلات (القوالب)', icon: FilePlus2, path: '/trips/plans', permissions: ['manage_trips'] }, 
        { title: 'تقسيم المجموعات', icon: UsersRound, path: '/trips/groups', permissions: ['manage_trips'] },
        // تم حذف "مراحل الرحلة" من هنا لأنها ستكون إجراءً داخل صفحة الإدارة
        { title: 'متابعة التأشيرات', icon: FileText, path: '/trips/visas', permissions: ['manage_trips'] },
        //{ title: 'حجز الطيران', icon: Plane, path: '/trips/flights', permissions: ['manage_trips'] }
      ]
    },
    {
      title: 'التقارير',
      icon: BarChart3,
      permissions: ['view_reports'],
      submenu: [
        { title: 'التقارير المالية', icon: FileBarChart, path: '/reports/financial', permissions: ['view_reports'] },
        { title: 'التقارير الإدارية', icon: ClipboardList, path: '/reports/administrative', permissions: ['view_reports'] }
      ]
    }
  ];

  const filterMenu = (menu) => {
    return menu.map(item => {
      const hasAccess = item.permissions.length === 0 || item.permissions.some(p => hasPermission(p));
      if (!hasAccess) return null;

      if (item.submenu) {
        const filteredSubmenu = item.submenu.filter(subItem => 
          subItem.permissions.length === 0 || subItem.permissions.some(p => hasPermission(p))
        );
        if (filteredSubmenu.length === 0) return null;
        return { ...item, submenu: filteredSubmenu };
      }

      return item;
    }).filter(Boolean);
  };

  const filteredMenuItems = filterMenu(menuItems);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b">
        <div className="flex items-center space-x-2 space-x-reverse">
          <Building2 className="w-8 h-8 text-blue-600" />
          <div>
            <h2 className="text-lg font-semibold">نظام إدارة الحج والعمرة</h2>
            <p className="text-sm text-gray-500">{user?.username || 'مستخدم'}</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {filteredMenuItems.map((item, index) => (
          <div key={index}>
            {item.submenu ? (
              <div className="space-y-1">
                <div className="flex items-center space-x-2 space-x-reverse p-2 text-gray-700 font-medium">
                  <item.icon className="w-5 h-5" />
                  <span>{item.title}</span>
                </div>
                <div className="mr-6 space-y-1">
                  {item.submenu.map((subItem, subIndex) => (
                    <Link
                      key={subIndex}
                      to={subItem.path}
                      className={`flex items-center space-x-2 space-x-reverse p-2 rounded-lg transition-colors ${
                        location.pathname === subItem.path
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <subItem.icon className="w-4 h-4" />
                      <span className="text-sm">{subItem.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                to={item.path}
                className={`flex items-center space-x-2 space-x-reverse p-2 rounded-lg transition-colors ${
                  location.pathname === item.path
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.title}</span>
              </Link>
            )}
          </div>
        ))}
      </nav>
      
      <div className="p-4 border-t">
        <Button 
          onClick={handleLogout} 
          variant="outline" 
          className="w-full flex items-center space-x-2 space-x-reverse"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 right-0 bg-white border-l">
        <SidebarContent />
      </div>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="lg:hidden fixed top-4 right-4 z-50">
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-64 p-0">
          <SidebarContent />
        </SheetContent>
      </Sheet>
      <div className="flex-1 lg:mr-64">
        <main className="p-6">
          <Outlet />
        </main>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
};

export default Layout;
  