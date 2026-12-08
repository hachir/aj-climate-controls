"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Activity,
  AirVent,
  AlertTriangle,
  BellRing,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Gauge,
  LayoutDashboard,
  LoaderCircle,
  Mail,
  Menu,
  MapPin,
  Moon,
  Phone,
  Plus,
  RefreshCw,
  Sun,
  Wrench,
  Zap,
} from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { defaultEquipmentView, filterEquipment, isEquipmentViewCustomized } from "@/lib/equipment-search";
import { SUPPORT_EMAIL, SUPPORT_EMAIL_HREF } from "@/lib/support";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Toaster } from "@/components/ui/sonner";

type Equipment = {
  id: number;
  name: string;
  type: string;
  location: string;
  status: "Online" | "Service" | "Offline";
  healthScore: number;
  zoneTemp: number;
  supplyTemp: number;
  staticPressure: number;
  runtimeHours: number;
  energyKw: number;
  lastService: string | null;
};

type WorkOrder = {
  id: number;
  code: string;
  equipmentName: string;
  title: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  status: "Open" | "In Progress" | "Completed";
  assignee: string | null;
  dueDate: string | null;
  notes: string;
  createdAt: string;
};

type Alarm = {
  id: number;
  code: string;
  equipmentName: string;
  severity: "Warning" | "High" | "Critical";
  message: string;
  status: "Active" | "Acknowledged";
  createdAt: string;
};

type Reading = {
  time: string;
  zoneTemp: number;
  supplyTemp: number;
  demand: number;
};

type ServiceAppointment = {
  id: number;
  title: string;
  equipmentName: string;
  location: string;
  serviceDate: string;
  startTime: string;
  endTime: string;
  technician: string;
  status: "Scheduled" | "In Progress" | "Completed" | "Cancelled";
  notes: string;
  createdAt: string;
};

type DashboardData = {
  summary: {
    totalAssets: number;
    onlineAssets: number;
    avgHealth: number;
    totalEnergy: number;
    activeAlarms: number;
  };
  equipment: Equipment[];
  workOrders: WorkOrder[];
  alarms: Alarm[];
  readings: Reading[];
  appointments: ServiceAppointment[];
  updatedAt: string;
};

const chartConfig = {
  zoneTemp: { label: "Zone temperature", color: "var(--primary)" },
  supplyTemp: { label: "Supply air", color: "var(--chart-supply)" },
} satisfies ChartConfig;

const navItems = [
  { label: "Overview", href: "#overview", icon: LayoutDashboard },
  { label: "Schedule", href: "#schedule", icon: CalendarDays },
  { label: "Equipment", href: "#equipment", icon: AirVent },
  { label: "Work orders", href: "#work-orders", icon: ClipboardList },
  { label: "Active alarms", href: "#alarms", icon: BellRing },
  { label: "HVAC Tools", href: "/tools", icon: Wrench },
];

function statusClass(value: string) {
  return `status-pill status-${value.toLowerCase().replaceAll(" ", "-")}`;
}

function formatDueDate(value: string | null) {
  if (!value) return "No due date";
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function formatAppointmentTime(value: string) {
  return new Date(`2000-01-01T${value}:00`).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function DashboardSkeleton() {
  return (
    <div className="dashboard-content" aria-label="Loading dashboard">
      <div className="kpi-grid">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton className="dashboard-skeleton h-[142px] rounded-none" key={item} />
        ))}
      </div>
      <div className="primary-grid">
        <Skeleton className="dashboard-skeleton h-[390px] rounded-none" />
        <Skeleton className="dashboard-skeleton h-[390px] rounded-none" />
      </div>
      <Skeleton className="dashboard-skeleton h-[410px] rounded-none" />
    </div>
  );
}

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const readTheme = () => document.documentElement.classList.contains("dark");
const serverTheme = () => false;

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [equipmentId, setEquipmentId] = useState("");
  const [equipmentQuery, setEquipmentQuery] = useState<string>(defaultEquipmentView.query);
  const [equipmentStatusFilter, setEquipmentStatusFilter] = useState<string>(defaultEquipmentView.status);
  const [equipmentSort, setEquipmentSort] = useState<string>(defaultEquipmentView.sort);
  const [priority, setPriority] = useState("Medium");
  const [hideCompletedOrders, setHideCompletedOrders] = useState(false);
  const [workOrderPriorityFilter, setWorkOrderPriorityFilter] = useState("All");
  const darkMode = useSyncExternalStore(subscribeTheme, readTheme, serverTheme);
  const [appointmentDialogOpen, setAppointmentDialogOpen] = useState(false);
  const [appointmentEquipmentId, setAppointmentEquipmentId] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTimeError, setAppointmentTimeError] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [hideCancelledVisits, setHideCancelledVisits] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>();

  const fetchDashboard = useCallback(async () => {
    try {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      const payload = (await response.json()) as DashboardData & { error?: string };
      if (!response.ok) throw new Error(payload.error ?? "Unable to load dashboard data.");
      setData(payload);
      setEquipmentId((current) => current || String(payload.equipment[0]?.id ?? ""));
      setAppointmentEquipmentId((current) => current || String(payload.equipment[0]?.id ?? ""));
      const today = dateKey(new Date());
      setSelectedDate((current) => current ?? parseDateKey(today));
      setAppointmentDate((current) => current || today);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const loadDashboard = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError("");
    await fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    // All state updates follow the awaited network response; initial loading is already true.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async external data synchronization
    void fetchDashboard();
  }, [fetchDashboard]);

  const toggleTheme = useCallback(() => {
    const next = !readTheme();
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.style.colorScheme = next ? "dark" : "light";
    try {
      window.localStorage.setItem("aj-theme", next ? "dark" : "light");
    } catch {
      toast.info("Theme changed for this page. Your browser could not save the preference.");
    }
  }, []);

  const mutate = useCallback(
    async (payload: Record<string, unknown>, successMessage: string) => {
      setSaving(true);
      try {
        const response = await fetch("/api/dashboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = (await response.json()) as { error?: string };
        if (!response.ok) throw new Error(result.error ?? "The update could not be saved.");
        await loadDashboard(true);
        toast.success(successMessage);
        return true;
      } catch (mutationError) {
        toast.error(
          mutationError instanceof Error ? mutationError.message : "The update could not be saved.",
        );
        return false;
      } finally {
        setSaving(false);
      }
    },
    [loadDashboard],
  );

  const handleNewWorkOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const saved = await mutate(
      {
        action: "create_work_order",
        title: form.get("title"),
        equipmentId,
        priority,
        dueDate: form.get("dueDate"),
        notes: form.get("notes"),
      },
      "Work order created",
    );

    if (saved) {
      formElement.reset();
      setPriority("Medium");
      setDialogOpen(false);
    }
  };

  const openAppointmentDialog = (date = selectedDate ?? new Date()) => {
    setAppointmentTimeError("");
    setSelectedDate(date);
    setCalendarMonth(date);
    setAppointmentDate(dateKey(date));
    setAppointmentDialogOpen(true);
  };

  const handleNewAppointment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    if (String(form.get("endTime")) <= String(form.get("startTime"))) {
      setAppointmentTimeError("End time must be after the start time on the same day.");
      const endTimeInput = formElement.elements.namedItem("endTime");
      if (endTimeInput instanceof HTMLInputElement) endTimeInput.focus();
      return;
    }
    setAppointmentTimeError("");
    const saved = await mutate(
      {
        action: "create_service_appointment",
        title: form.get("title"),
        equipmentId: appointmentEquipmentId,
        serviceDate: appointmentDate,
        startTime: form.get("startTime"),
        endTime: form.get("endTime"),
        technician: form.get("technician"),
        notes: form.get("notes"),
      },
      "Service appointment scheduled",
    );

    if (saved) {
      setSelectedDate(parseDateKey(appointmentDate));
      setCalendarMonth(parseDateKey(appointmentDate));
      formElement.reset();
      setAppointmentDialogOpen(false);
    }
  };

  const activeAlarms = useMemo(
    () => data?.alarms.filter((alarm) => alarm.status === "Active") ?? [],
    [data],
  );

  const visibleWorkOrders = useMemo(
    () => (data?.workOrders.filter((order) =>
      (!hideCompletedOrders || order.status !== "Completed") &&
      (workOrderPriorityFilter === "All" || order.priority === workOrderPriorityFilter)
    ) ?? [])
      .sort((a, b) => (a.dueDate ?? "9999-12-31").localeCompare(b.dueDate ?? "9999-12-31")),
    [data, hideCompletedOrders, workOrderPriorityFilter],
  );

  const visibleEquipment = useMemo(
    () => {
      const equipment = [...filterEquipment(data?.equipment ?? [], equipmentQuery, equipmentStatusFilter)];
      if (equipmentSort === "name") equipment.sort((a, b) => a.name.localeCompare(b.name));
      if (equipmentSort === "runtime") equipment.sort((a, b) => b.runtimeHours - a.runtimeHours);
      if (equipmentSort === "health") equipment.sort((a, b) => a.healthScore - b.healthScore);
      if (equipmentSort === "service") equipment.sort((a, b) =>
        (a.lastService || "9999-12-31").localeCompare(b.lastService || "9999-12-31"));
      return equipment;
    },
    [data, equipmentQuery, equipmentStatusFilter, equipmentSort],
  );

  const appointmentDates = useMemo(
    () => data?.appointments
      .filter((appointment) => appointment.status !== "Cancelled")
      .map((appointment) => parseDateKey(appointment.serviceDate)) ?? [],
    [data],
  );

  const selectedAppointments = useMemo(() => {
    if (!data || !selectedDate) return [];
    const selectedKey = dateKey(selectedDate);
    return data.appointments
      .filter((appointment) => appointment.serviceDate === selectedKey &&
        (!hideCancelledVisits || appointment.status !== "Cancelled"))
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [data, selectedDate, hideCancelledVisits]);

  return (
    <>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <main className="dashboard-app">
        <a className="dashboard-skip-link" href="#dashboard-content">Skip to dashboard content</a>
        <header className="main-navbar">
          <div className="navbar-inner">
            <a className="dashboard-brand" href="#overview" aria-label="AJ Climate Controls dashboard">
              <img className="brand-mark" src="/logo-mark.svg" alt="" width="48" height="48" />
              <div><strong>AJ Climate</strong><small>Operations Dashboard</small></div>
            </a>

            <nav className="desktop-navbar" aria-label="Dashboard navigation">
              {navItems.map(({ label, href }, index) => (
                <a className={index === 0 ? "active" : ""} href={href} key={label}>{label}</a>
              ))}
            </nav>

            <div className="navbar-actions">
              <span className="sync-label"><span className="live-dot" /> Live database</span>
              <Button
                variant="outline"
                size="icon"
                className="theme-toggle"
                onClick={toggleTheme}
                aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                aria-pressed={darkMode}
                title={darkMode ? "Light mode" : "Dark mode"}
              >
                {darkMode ? <Sun /> : <Moon />}
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="refresh-button"
                onClick={() => void loadDashboard(true)}
                disabled={loading || refreshing}
                aria-label={loading || refreshing ? "Refreshing dashboard" : "Refresh dashboard"}
                aria-busy={loading || refreshing}
              >
                <RefreshCw className={loading || refreshing ? "animate-spin" : ""} />
              </Button>
              <DialogTrigger asChild>
                <Button className="orange-button desktop-work-button"><Plus /> New work order</Button>
              </DialogTrigger>

              <Sheet>
                <SheetTrigger asChild>
                  <Button className="mobile-menu-button" variant="outline" size="icon" aria-label="Open navigation menu">
                    <Menu />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="mobile-menu-panel">
                  <SheetHeader className="mobile-menu-header">
                    <SheetTitle>
                      <span className="mobile-menu-brand">
                        <img src="/logo-mark.svg" alt="" width="42" height="42" />
                        <span>AJ Climate Controls</span>
                      </span>
                    </SheetTitle>
                    <SheetDescription>HVAC operations navigation</SheetDescription>
                  </SheetHeader>
                  <nav className="mobile-navbar" aria-label="Mobile dashboard navigation">
                    {navItems.map(({ label, href, icon: Icon }) => (
                      <SheetClose asChild key={label}>
                        <a href={href}><Icon /><span>{label}</span></a>
                      </SheetClose>
                    ))}
                  </nav>
                  <div className="mobile-menu-status">
                    <span className="live-dot" />
                    <div><strong>Database connected</strong><small>Persistent D1 storage</small></div>
                  </div>
                  <Button className="mobile-theme-button" variant="outline" onClick={toggleTheme}>
                    {darkMode ? <Sun /> : <Moon />}
                    <span>{darkMode ? "Switch to light mode" : "Switch to dark mode"}</span>
                  </Button>
                  <SheetClose asChild>
                    <Button className="orange-button mobile-work-button" onClick={() => setDialogOpen(true)}>
                      <Plus /> New work order
                    </Button>
                  </SheetClose>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>

        <DialogContent className="work-order-dialog">
          <form onSubmit={handleNewWorkOrder}>
            <DialogHeader>
              <DialogTitle>Create work order</DialogTitle>
              <DialogDescription>Add a maintenance task to the operations database.</DialogDescription>
            </DialogHeader>
            <div className="dialog-form-grid">
              <label className="full-field">
                <span>Work description</span>
                <Input name="title" placeholder="Example: Inspect supply fan VFD" required maxLength={120} />
              </label>
              <label>
                <span>Equipment</span>
                <Select value={equipmentId} onValueChange={setEquipmentId} required>
                  <SelectTrigger className="w-full" aria-label="Work order equipment"><SelectValue placeholder="Select equipment" /></SelectTrigger>
                  <SelectContent>
                    {data?.equipment.map((item) => (
                      <SelectItem key={item.id} value={String(item.id)}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label>
                <span>Priority</span>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="w-full" aria-label="Work order priority"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Low', 'Medium', 'High', 'Critical'].map((item) => (
                      <SelectItem key={item} value={item}>{item}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="full-field">
                <span>Due date</span>
                <Input name="dueDate" type="date" />
              </label>
              <label className="full-field">
                <span>Notes</span>
                <Textarea name="notes" placeholder="Add troubleshooting details or parts required…" maxLength={600} />
              </label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button className="orange-button" type="submit" disabled={saving || !equipmentId}>
                {saving && <LoaderCircle className="animate-spin" />} Save work order
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>

        <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {loading ? "Loading dashboard." : refreshing ? "Refreshing dashboard." : data && !error ? "Dashboard updated." : ""}
        </span>
        <div id="dashboard-content" tabIndex={-1}>
        {loading ? (
          <DashboardSkeleton />
        ) : error ? (
          <div className="dashboard-error" role="alert">
            <AlertTriangle />
            <h1>Dashboard data is unavailable</h1>
            <p>{error}</p>
            <Button className="orange-button" onClick={() => void loadDashboard()}>Try again</Button>
          </div>
        ) : data ? (
          <div className="dashboard-content" id="overview">
            <div className="page-heading">
              <div>
                <span className="page-eyebrow">Operations overview</span>
                <h1>Good afternoon, AJ.</h1>
                <p>Monitor equipment health, resolve alarms, and manage service work from one place.</p>
              </div>
              <div className="last-updated">
                <Activity />
                <span>Last synchronized<strong>{new Date(data.updatedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</strong></span>
              </div>
            </div>

            <section className="kpi-grid" aria-label="System summary">
              <article className="kpi-card">
                <div className="kpi-icon"><Building2 /></div>
                <div className="kpi-label"><span>Total equipment</span><strong>{data.summary.totalAssets}</strong></div>
                <small>{data.summary.onlineAssets} currently online</small>
              </article>
              <article className="kpi-card">
                <div className="kpi-icon green"><Gauge /></div>
                <div className="kpi-label"><span>Average health</span><strong>{data.summary.avgHealth}<em>%</em></strong></div>
                <small>Across all connected assets</small>
              </article>
              <article className="kpi-card">
                <div className="kpi-icon red"><BellRing /></div>
                <div className="kpi-label"><span>Active alarms</span><strong>{data.summary.activeAlarms}</strong></div>
                <small>{activeAlarms.filter((alarm) => alarm.severity === "Critical").length} critical condition</small>
              </article>
              <article className="kpi-card">
                <div className="kpi-icon amber"><Zap /></div>
                <div className="kpi-label"><span>Current demand</span><strong>{data.summary.totalEnergy}<em> kW</em></strong></div>
                <small>Combined equipment load</small>
              </article>
            </section>

            <div className="primary-grid">
              <section className="dashboard-card performance-card">
                <div className="card-heading">
                  <div><span>Performance trend</span><h2>RTU-12 temperature</h2></div>
                  <div className="chart-legend"><span className="zone" /> Zone temp <span className="supply" /> Supply air</div>
                </div>
                <ChartContainer config={chartConfig} className="performance-chart" initialDimension={{ width: 700, height: 280 }}>
                  <LineChart data={data.readings} margin={{ top: 14, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid vertical={false} strokeDasharray="4 4" />
                    <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={12} />
                    <YAxis domain={[50, 82]} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}°`} />
                    <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
                    <Line type="monotone" dataKey="zoneTemp" stroke="var(--color-zoneTemp)" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="supplyTemp" stroke="var(--color-supplyTemp)" strokeWidth={2.2} dot={false} />
                  </LineChart>
                </ChartContainer>
              </section>

              <section className="dashboard-card alarm-card" id="alarms">
                <div className="card-heading">
                  <div><span>Needs attention</span><h2>Active alarms</h2></div>
                  <strong className="record-count">{activeAlarms.length}</strong>
                </div>
                <div className="alarm-list">
                  {activeAlarms.length ? activeAlarms.map((alarm) => (
                    <article className="alarm-item" key={alarm.id}>
                      <div className={`severity-marker severity-${alarm.severity.toLowerCase()}`}><AlertTriangle /></div>
                      <div className="alarm-copy">
                        <div><strong>{alarm.equipmentName}</strong><span className={statusClass(alarm.severity)}>{alarm.severity}</span></div>
                        <p>{alarm.message}</p>
                        <small>{alarm.code} · Active</small>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ack-button"
                        aria-label={`Acknowledge ${alarm.code} for ${alarm.equipmentName}`}
                        disabled={saving}
                        onClick={() => void mutate({ action: "acknowledge_alarm", id: alarm.id }, `${alarm.code} acknowledged`)}
                      >
                        Acknowledge
                      </Button>
                    </article>
                  )) : (
                    <Empty className="compact-empty">
                      <EmptyHeader>
                        <EmptyMedia variant="icon"><CheckCircle2 /></EmptyMedia>
                        <EmptyTitle>No active alarms</EmptyTitle>
                        <EmptyDescription>Every monitored condition is currently normal.</EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  )}
                </div>
              </section>
            </div>

            <section className="dashboard-card schedule-card" id="schedule">
              <div className="card-heading table-heading">
                <div><span>Service planning</span><h2>Appointment calendar</h2></div>
                <Button className="orange-button" size="sm" onClick={() => openAppointmentDialog()}>
                  <Plus /> Schedule visit
                </Button>
              </div>
              <div className="schedule-layout">
                <div className="calendar-panel">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mb-3"
                    onClick={() => {
                      const today = new Date();
                      setSelectedDate(today);
                      setCalendarMonth(today);
                    }}
                    aria-label="Show today's service visits"
                  >
                    <CalendarDays /> Today
                  </Button>
                  {selectedDate ? (
                    <Calendar
                      mode="single"
                      required
                      selected={selectedDate}
                      month={calendarMonth ?? selectedDate}
                      onMonthChange={setCalendarMonth}
                      onSelect={setSelectedDate}
                      modifiers={{ scheduled: appointmentDates }}
                      modifiersClassNames={{ scheduled: "has-appointments" }}
                      className="service-calendar"
                    />
                  ) : <Skeleton className="dashboard-skeleton h-[340px] rounded-none" />}
                  <div className="calendar-key"><span /> Scheduled service day</div>
                </div>

                <div className="day-agenda">
                  <div className="agenda-heading">
                    <div>
                      <span>Selected date</span>
                      <h3>{selectedDate?.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</h3>
                    </div>
                    <strong role="status" aria-live="polite">{selectedAppointments.length} visits{hideCancelledVisits ? " shown" : ""}</strong>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 px-5 py-3 text-sm" htmlFor="hide-cancelled-visits">
                    <Checkbox id="hide-cancelled-visits" checked={hideCancelledVisits}
                      onCheckedChange={(checked) => setHideCancelledVisits(checked === true)} />
                    Hide cancelled visits
                  </label>
                  <div className="appointment-list">
                    {selectedAppointments.length ? selectedAppointments.map((appointment) => (
                      <article className="appointment-item" key={appointment.id}>
                        <div className="appointment-time">
                          <Clock3 />
                          <strong>{formatAppointmentTime(appointment.startTime)}</strong>
                          <span>{formatAppointmentTime(appointment.endTime)}</span>
                        </div>
                        <div className="appointment-copy">
                          <h4>{appointment.title}</h4>
                          <p><AirVent /> {appointment.equipmentName} · {appointment.location}</p>
                          <small>Technician: {appointment.technician}</small>
                          {appointment.notes?.trim() && (
                            <div className="appointment-notes">
                              <strong>Notes: </strong>{appointment.notes}
                            </div>
                          )}
                        </div>
                        <Select
                          value={appointment.status}
                          disabled={saving}
                          onValueChange={(status) => void mutate(
                            { action: "update_appointment_status", id: appointment.id, status },
                            `${appointment.title} updated`,
                          )}
                        >
                          <SelectTrigger className={`appointment-status ${statusClass(appointment.status)}`} aria-label={`Status for ${appointment.title} on ${appointment.serviceDate} at ${appointment.startTime}`}><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Scheduled">Scheduled</SelectItem>
                            <SelectItem value="In Progress">In Progress</SelectItem>
                            <SelectItem value="Completed">Completed</SelectItem>
                            <SelectItem value="Cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </article>
                    )) : (
                      <Empty className="agenda-empty">
                        <EmptyHeader>
                          <EmptyMedia variant="icon"><CalendarDays /></EmptyMedia>
                          <EmptyTitle>{hideCancelledVisits ? "No matching visits" : "No visits scheduled"}</EmptyTitle>
                          <EmptyDescription>{hideCancelledVisits ? "Show cancelled visits, select another date, or schedule a service visit." : "Select another date or schedule a service visit."}</EmptyDescription>
                        </EmptyHeader>
                        <Button variant="outline" size="sm" onClick={() => openAppointmentDialog()}><Plus /> Schedule visit</Button>
                      </Empty>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section className="dashboard-card table-card" id="equipment">
              <div className="card-heading table-heading">
                <div><span>Asset registry</span><h2>Equipment status</h2></div>
                <strong className="record-count" role="status" aria-live="polite">
                  {equipmentQuery.trim() || equipmentStatusFilter !== "All" ? `${visibleEquipment.length} of ${data.equipment.length} assets` : `${data.equipment.length} assets`}
                </strong>
              </div>
              {data.equipment.length > 0 && (
                <div className="flex flex-wrap items-end gap-3 border-b px-5 py-4">
                  <label className="flex min-w-0 flex-1 flex-col gap-2 text-sm" htmlFor="equipment-search">
                    Search equipment
                    <Input
                      id="equipment-search"
                      type="search"
                      value={equipmentQuery}
                      onChange={(event) => setEquipmentQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
                          event.preventDefault();
                          setEquipmentQuery("");
                        }
                      }}
                      aria-describedby="equipment-search-hint"
                      placeholder="Name, type, or location"
                      autoComplete="off"
                    />
                    <span id="equipment-search-hint" className="text-sm text-muted-foreground">Press Escape to clear your search.</span>
                  </label>
                  <div className="flex flex-col gap-2 text-sm">
                    <span id="equipment-status-filter-label">Filter by status</span>
                    <Select value={equipmentStatusFilter} onValueChange={setEquipmentStatusFilter}>
                      <SelectTrigger className="w-40" aria-labelledby="equipment-status-filter-label"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All statuses</SelectItem>
                        <SelectItem value="Online">Online</SelectItem>
                        <SelectItem value="Service">Service</SelectItem>
                        <SelectItem value="Offline">Offline</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-2 text-sm">
                    <span id="equipment-sort-label">Sort equipment</span>
                    <Select value={equipmentSort} onValueChange={setEquipmentSort}>
                      <SelectTrigger className="w-56" aria-labelledby="equipment-sort-label"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default">Default order</SelectItem>
                        <SelectItem value="name">Name (A–Z)</SelectItem>
                        <SelectItem value="runtime">Runtime (highest first)</SelectItem>
                        <SelectItem value="health">Health (lowest first)</SelectItem>
                        <SelectItem value="service">Service (oldest first)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {isEquipmentViewCustomized(equipmentQuery, equipmentStatusFilter, equipmentSort) && (
                    <Button type="button" variant="outline" onClick={() => {
                      setEquipmentQuery(defaultEquipmentView.query);
                      setEquipmentStatusFilter(defaultEquipmentView.status);
                      setEquipmentSort(defaultEquipmentView.sort);
                    }}>Reset equipment view</Button>
                  )}
                </div>
              )}
              {visibleEquipment.length ? (
                <Table className="operations-table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Equipment</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Last service</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Health</TableHead>
                      <TableHead>Zone / Supply</TableHead>
                      <TableHead>Static</TableHead>
                      <TableHead>Load</TableHead>
                      <TableHead>Runtime (hours)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleEquipment.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="equipment-name"><span><AirVent /></span><div><strong>{item.name}</strong><small>{item.type}</small></div></div>
                        </TableCell>
                        <TableCell>{item.location}</TableCell>
                        <TableCell>
                          {item.lastService ? (
                            <time dateTime={item.lastService}>{formatDueDate(item.lastService)}</time>
                          ) : "Not recorded"}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={item.status}
                            disabled={saving}
                            onValueChange={(status) => void mutate({ action: "update_equipment_status", id: item.id, status }, `${item.name} status updated`)}
                          >
                            <SelectTrigger className={`status-select ${statusClass(item.status)}`} aria-label={`Equipment status for ${item.name}`}><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Online">Online</SelectItem>
                              <SelectItem value="Service">Service</SelectItem>
                              <SelectItem value="Offline">Offline</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell><div className="health-cell"><span><i style={{ width: `${item.healthScore}%` }} /></span><strong>{item.healthScore}%</strong></div></TableCell>
                        <TableCell><div className="temperature-cell"><strong>{item.zoneTemp}°</strong><span>/</span><strong>{item.supplyTemp}°F</strong></div></TableCell>
                        <TableCell>{item.staticPressure} in.</TableCell>
                        <TableCell><strong>{item.energyKw} kW</strong></TableCell>
                        <TableCell>{item.runtimeHours.toLocaleString("en-US")}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : data.equipment.length ? (
                <Empty><EmptyHeader><EmptyMedia variant="icon"><AirVent /></EmptyMedia><EmptyTitle>No matching equipment</EmptyTitle><EmptyDescription>Try another search or status, or clear the filters to show all equipment.</EmptyDescription></EmptyHeader></Empty>
              ) : (
                <Empty><EmptyHeader><EmptyMedia variant="icon"><AirVent /></EmptyMedia><EmptyTitle>No equipment found</EmptyTitle><EmptyDescription>Add equipment records to begin monitoring.</EmptyDescription></EmptyHeader></Empty>
              )}
            </section>

            <section className="dashboard-card table-card" id="work-orders">
              <div className="card-heading table-heading">
                <div><span>Maintenance workflow</span><h2>Work orders</h2></div>
                <Button variant="outline" size="sm" onClick={() => setDialogOpen(true)}><Plus /> Add work order</Button>
              </div>
              {data.workOrders.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 text-sm">
                  <label className="flex cursor-pointer items-center gap-2" htmlFor="hide-completed-orders">
                    <Checkbox
                      id="hide-completed-orders"
                      checked={hideCompletedOrders}
                      onCheckedChange={(checked) => setHideCompletedOrders(checked === true)}
                    />
                    Hide completed orders
                  </label>
                  <div className="flex flex-col gap-2">
                    <span id="work-order-priority-filter-label">Filter by priority</span>
                    <Select value={workOrderPriorityFilter} onValueChange={setWorkOrderPriorityFilter}>
                      <SelectTrigger className="w-40" aria-labelledby="work-order-priority-filter-label"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All priorities</SelectItem>
                        {['Critical', 'High', 'Medium', 'Low'].map((item) => (
                          <SelectItem key={item} value={item}>{item}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={!hideCompletedOrders && workOrderPriorityFilter === "All"}
                    onClick={() => {
                      setHideCompletedOrders(false);
                      setWorkOrderPriorityFilter("All");
                    }}
                  >Clear work order filters</Button>
                  <span role="status" aria-live="polite">{visibleWorkOrders.length} of {data.workOrders.length} orders</span>
                </div>
              )}
              {visibleWorkOrders.length ? (
                <Table className="operations-table work-order-table">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Equipment</TableHead>
                      <TableHead>Work description</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Due date</TableHead>
                      <TableHead>Assigned</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleWorkOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell><strong className="order-code">{order.code}</strong></TableCell>
                        <TableCell><strong>{order.equipmentName}</strong></TableCell>
                        <TableCell>
                          <span className="work-title">{order.title}</span>
                          {order.notes?.trim() && (
                            <div className="work-order-notes">
                              <strong>Notes: </strong>{order.notes}
                            </div>
                          )}
                        </TableCell>
                        <TableCell><span className={statusClass(order.priority)}>{order.priority}</span></TableCell>
                        <TableCell><span className="due-date"><CalendarDays />{formatDueDate(order.dueDate)}</span></TableCell>
                        <TableCell>{order.assignee ?? "Unassigned"}</TableCell>
                        <TableCell>
                          <Select
                            value={order.status}
                            disabled={saving}
                            onValueChange={(status) => void mutate({ action: "update_work_order", id: order.id, status }, `${order.code} updated`)}
                          >
                            <SelectTrigger className={`status-select ${statusClass(order.status)}`} aria-label={`Work order status for ${order.code}`}><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Open">Open</SelectItem>
                              <SelectItem value="In Progress">In Progress</SelectItem>
                              <SelectItem value="Completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : data.workOrders.length ? (
                <Empty>
                  <EmptyHeader><EmptyMedia variant="icon"><CheckCircle2 /></EmptyMedia><EmptyTitle>No matching work orders</EmptyTitle><EmptyDescription>Change the priority filter or show all orders to review your maintenance history.</EmptyDescription></EmptyHeader>
                  <Button type="button" variant="outline" onClick={() => {
                    setHideCompletedOrders(false);
                    setWorkOrderPriorityFilter("All");
                  }}>Show all orders</Button>
                </Empty>
              ) : (
                <Empty><EmptyHeader><EmptyMedia variant="icon"><Wrench /></EmptyMedia><EmptyTitle>No work orders</EmptyTitle><EmptyDescription>Create the first maintenance task for your team.</EmptyDescription></EmptyHeader></Empty>
              )}
            </section>

            <footer className="company-footer" aria-label="AJ Climate Controls company information">
              <div className="footer-grid">
                <div className="footer-brand-column">
                  <a className="dashboard-brand" href="#overview" aria-label="Back to dashboard overview">
                    <img className="brand-mark" src="/logo-mark.svg" alt="" width="50" height="50" />
                    <div><strong>AJ Climate Controls</strong><small>Building Intelligence</small></div>
                  </a>
                  <p>Professional HVAC controls, building automation, and equipment performance monitoring for commercial facilities.</p>
                  <span className="demo-label">Demo company information</span>
                </div>

                <div className="footer-column">
                  <h2>Contact</h2>
                  <a className="footer-contact" href="tel:+18015550148">
                    <Phone /><span><small>Phone</small><strong>(801) 555-0148</strong></span>
                  </a>
                  <a className="footer-contact" href={SUPPORT_EMAIL_HREF}>
                    <Mail /><span><small>Email</small><strong>{SUPPORT_EMAIL}</strong></span>
                  </a>
                </div>

                <div className="footer-column">
                  <h2>Company</h2>
                  <div className="footer-contact">
                    <MapPin /><span><small>Service area</small><strong>Salt Lake City &amp; Wasatch Front, Utah</strong></span>
                  </div>
                  <div className="footer-contact">
                    <Clock3 /><span><small>Business hours</small><strong>Monday–Friday · 7:00 AM–5:00 PM</strong></span>
                  </div>
                </div>

                <div className="footer-column footer-links-column">
                  <h2>Dashboard</h2>
                  <nav aria-label="Footer dashboard navigation">
                    {navItems.map(({ label, href }) => <a href={href} key={label}>{label}</a>)}
                  </nav>
                </div>
              </div>
              <div className="footer-bottom">
                <span>© {new Date().getFullYear()} AJ Climate Controls. All rights reserved.</span>
                <span><span className="live-dot" /> Operations database online</span>
              </div>
            </footer>
          </div>
        ) : null}
        </div>
          <Toaster position="bottom-right" richColors />
        </main>
      </Dialog>

      <Dialog open={appointmentDialogOpen} onOpenChange={setAppointmentDialogOpen}>
        <DialogContent className="work-order-dialog appointment-dialog">
          <form onSubmit={handleNewAppointment}>
            <DialogHeader>
              <DialogTitle>Schedule service visit</DialogTitle>
              <DialogDescription>Add an HVAC service appointment to the operations calendar.</DialogDescription>
            </DialogHeader>
            <div className="dialog-form-grid">
              <label className="full-field">
                <span>Visit description</span>
                <Input name="title" placeholder="Example: RTU controls inspection" required maxLength={120} />
              </label>
              <label>
                <span>Equipment</span>
                <Select value={appointmentEquipmentId} onValueChange={setAppointmentEquipmentId} required>
                  <SelectTrigger className="w-full" aria-label="Service visit equipment"><SelectValue placeholder="Select equipment" /></SelectTrigger>
                  <SelectContent>
                    {data?.equipment.map((item) => (
                      <SelectItem key={item.id} value={String(item.id)}>{item.name} · {item.location}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label>
                <span>Technician</span>
                <Input name="technician" defaultValue="AJ" required maxLength={80} />
              </label>
              <label>
                <span>Service date</span>
                <Input
                  name="serviceDate"
                  type="date"
                  value={appointmentDate}
                  onChange={(event) => {
                    setAppointmentDate(event.target.value);
                    if (event.target.value) {
                      const date = parseDateKey(event.target.value);
                      setSelectedDate(date);
                      setCalendarMonth(date);
                    }
                  }}
                  required
                />
              </label>
              <label>
                <span>Start time</span>
                <Input name="startTime" type="time" defaultValue="08:00" required onChange={() => setAppointmentTimeError("")} />
              </label>
              <label>
                <span>End time</span>
                <Input name="endTime" type="time" defaultValue="09:00" required
                  onChange={() => setAppointmentTimeError("")}
                  aria-invalid={Boolean(appointmentTimeError)}
                  aria-describedby={appointmentTimeError ? "appointment-time-error" : undefined}
                />
                {appointmentTimeError && <p id="appointment-time-error" role="alert" className="text-sm text-destructive">{appointmentTimeError}</p>}
              </label>
              <label className="full-field">
                <span>Notes</span>
                <Textarea name="notes" placeholder="Add access details, tools, or parts required…" maxLength={600} />
              </label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAppointmentDialogOpen(false)}>Cancel</Button>
              <Button className="orange-button" type="submit" disabled={saving || !appointmentEquipmentId || !appointmentDate}>
                {saving && <LoaderCircle className="animate-spin" />} Save appointment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
