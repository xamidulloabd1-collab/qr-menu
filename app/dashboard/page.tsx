import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UtensilsCrossed, Users, Receipt, TrendingUp, ArrowUpRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  // Hozircha statik ma'lumotlar (keyingi qadamda IndexedDB dan olinadi)
  const stats = [
    { title: "Jami taomlar", value: "42", icon: UtensilsCrossed, trend: "+3 bugun" },
    { title: "Faol stollar", value: "12", icon: Users, trend: "8 band" },
    { title: "Bugungi buyurtmalar", value: "24", icon: Receipt, trend: "+12%" },
    { title: "Bugungi tushum", value: "1,250,000", icon: TrendingUp, trend: "so'm" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bosh sahifa</h1>
          <p className="text-muted-foreground">Xush kelibsiz! Restoraningizning bugungi holati.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-white">
          Yangi buyurtma qo'shish
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3 text-primary" />
                {stat.trend}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Orders */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>So'nggi buyurtmalar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Receipt className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Buyurtma #1024{i}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> 5 daqiqa oldin • Stol 0{i}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">125,000 so'm</p>
                    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      Tayyor
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions / Status */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Tezkor amallar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <Button variant="outline" className="w-full justify-start h-12">
               <UtensilsCrossed className="mr-2 h-4 w-4" /> Yangi taom qo'shish
             </Button>
             <Button variant="outline" className="w-full justify-start h-12">
               <Users className="mr-2 h-4 w-4" /> Stol holatini o'zgartirish
             </Button>
             <Button variant="outline" className="w-full justify-start h-12">
               <TrendingUp className="mr-2 h-4 w-4" /> Hisobotni yuklash
             </Button>
             <div className="pt-4 border-t">
               <h4 className="text-sm font-medium mb-3">Oshxona holati</h4>
               <div className="space-y-2">
                 <div className="flex justify-between text-sm">
                   <span className="text-muted-foreground">Yangi buyurtmalar</span>
                   <span className="font-medium text-orange-500">3</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span className="text-muted-foreground">Tayyorlanmoqda</span>
                   <span className="font-medium text-blue-500">5</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span className="text-muted-foreground">Tayyor</span>
                   <span className="font-medium text-green-500">2</span>
                 </div>
               </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
