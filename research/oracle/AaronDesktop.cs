using System;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

public static class AaronDesktop {
    [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)]
    struct Startup {
        public int size;
        public string reserved, desktop, title;
        public int x, y, width, height, columns, rows, fill, flags;
        public short show, padding;
        public IntPtr extra, input, output, error;
    }
    [StructLayout(LayoutKind.Sequential)]
    struct Info { public IntPtr process, thread; public int pid, tid; }
    [DllImport("user32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern IntPtr CreateDesktop(string name, string device, IntPtr mode, int flags, int access, IntPtr security);
    [DllImport("user32.dll")] static extern bool CloseDesktop(IntPtr desktop);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern bool CreateProcess(string exe, StringBuilder args, IntPtr ps, IntPtr ts, bool inherit,
        int flags, IntPtr env, string dir, ref Startup startup, out Info info);
    [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr handle);

    // No desktop switch or input forwarding. Windows retains the desktop while in use.
    static IntPtr owned;
    public static void Release() {
        if (owned != IntPtr.Zero) { CloseDesktop(owned); owned = IntPtr.Zero; }
    }
    public static Process Start(string dir, string source, string output) {
        string name = "Aaron-" + Guid.NewGuid().ToString("N");
        IntPtr desktop = CreateDesktop(name,null,IntPtr.Zero,0,0x1ff,IntPtr.Zero);
        if (desktop == IntPtr.Zero) throw new System.ComponentModel.Win32Exception();
        try {
            string exe = Path.Combine(dir,"AARON.exe");
            var args = new StringBuilder("\"" + exe + "\" -L \"" + source + "\"" + " -- screen-saver");
            var startup = new Startup { size=Marshal.SizeOf(typeof(Startup)), desktop=name, flags=1, show=0 };
            Info info;
            if (!CreateProcess(exe,args,IntPtr.Zero,IntPtr.Zero,false,0x08000000,IntPtr.Zero,dir,ref startup,out info))
                throw new System.ComponentModel.Win32Exception();
            try {
                Process child = Process.GetProcessById(info.pid);
                try {
                    var handle = child.Handle;
                    File.WriteAllText(Path.Combine(output,"desktop.txt"),name + " " + info.pid + " " + args);
                    owned = desktop;
                    desktop = IntPtr.Zero;
                    return child;
                } catch {
                    if (!child.HasExited) { child.Kill(); child.WaitForExit(10000); }
                    throw;
                }
            } finally { CloseHandle(info.thread); CloseHandle(info.process); }
        } finally { if (desktop != IntPtr.Zero) CloseDesktop(desktop); }
    }
}
