// Claude in Hebrew - opens the Claude desktop app and adds the Hebrew translation to it
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Net.WebSockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;

[assembly: AssemblyTitle("קלוד בעברית")]
[assembly: AssemblyProduct("קלוד בעברית")]
[assembly: AssemblyVersion("1.0.4.0")]
[assembly: AssemblyFileVersion("1.0.4.0")]

[ComImport, Guid("2e941141-7f97-4756-ba1d-9decde894a3d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IApplicationActivationManager
{
    [PreserveSig]
    int ActivateApplication([In, MarshalAs(UnmanagedType.LPWStr)] string appUserModelId, [In, MarshalAs(UnmanagedType.LPWStr)] string arguments, [In] int options, [Out] out uint processId);
    int ActivateForFile(IntPtr appUserModelId, IntPtr itemArray, IntPtr verb, out uint processId);
    int ActivateForProtocol(IntPtr appUserModelId, IntPtr itemArray, out uint processId);
}

[ComImport, Guid("45BA127D-10A8-46EA-8AB7-56EA9078943C")]
class ApplicationActivationManager { }

static class Program
{
    const string Title = "קלוד בעברית";
    const string ScriptUrl = "https://raw.githubusercontent.com/3354yv-art/claude-code-hebrew/main/claude-code-hebrew.user.js";

    static readonly JavaScriptSerializer Json = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
    static readonly HashSet<string> Attached = new HashSet<string>();
    static readonly object AttachedLock = new object();
    static readonly string PageFilter = Environment.GetEnvironmentVariable("CLAUDE_HEBREW_FILTER") ?? "https://claude.ai";
    static string folder;
    static string payload;
    static int port;

    [STAThread]
    static void Main()
    {
        try
        {
            Run();
        }
        catch (Exception error)
        {
            Show("משהו השתבש: " + error.Message, MessageBoxIcon.Error);
        }
    }

    static void Show(string text, MessageBoxIcon icon)
    {
        MessageBox.Show(text, Title, MessageBoxButtons.OK, icon, MessageBoxDefaultButton.Button1,
            MessageBoxOptions.RightAlign | MessageBoxOptions.RtlReading);
    }

    static void Run()
    {
        ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
        folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "ClaudeHebrew");
        Directory.CreateDirectory(folder);
        Install();

        string app = FindClaude();
        if (app == null)
        {
            Show("לא נמצאה במחשב האפליקציה של קלוד. צריך להתקין אותה מהאתר claude.ai/download", MessageBoxIcon.Warning);
            return;
        }
        string appRoot = AppRoot(app);

        string script = LoadScript();
        if (script == null)
        {
            Show("לא הצלחתי להוריד את התרגום. בדוק שיש אינטרנט ונסה שוב.", MessageBoxIcon.Warning);
            return;
        }
        payload = BuildPayload(script);

        // Claude opens only one window, so a running copy must be closed first
        List<Process> running = ClaudeProcesses(appRoot);
        if (running.Count == 0) KillAll(appRoot);
        if (running.Count > 0)
        {
            DialogResult answer = MessageBox.Show("קלוד פתוח עכשיו. כדי לפתוח אותו בעברית צריך לסגור אותו. לסגור ולפתוח מחדש?",
                Title, MessageBoxButtons.YesNo, MessageBoxIcon.Question, MessageBoxDefaultButton.Button1,
                MessageBoxOptions.RightAlign | MessageBoxOptions.RtlReading);
            if (answer != DialogResult.Yes) return;
            foreach (Process process in running) { try { process.CloseMainWindow(); } catch { } }
            Thread.Sleep(3000);
            KillAll(appRoot);
            Thread.Sleep(2000);
        }

        port = FreePort();
        string arguments = "--remote-debugging-port=" + port + " --remote-debugging-address=127.0.0.1";
        if (packageId != null)
        {
            // The Store version must be started through Windows itself
            uint pid = 0;
            int result = ((IApplicationActivationManager)new ApplicationActivationManager()).ActivateApplication(packageId, arguments, 0, out pid);
            if (result != 0)
            {
                // Windows refused, so try to start the program file itself
                try
                {
                    var direct = new ProcessStartInfo(app, arguments);
                    direct.UseShellExecute = false;
                    direct.WorkingDirectory = Path.GetDirectoryName(app);
                    Process.Start(direct);
                }
                catch (Exception error)
                {
                    Show("לא הצלחתי לפתוח את קלוד. קוד שגיאה: " + result.ToString("X") + " " + error.Message, MessageBoxIcon.Error);
                    return;
                }
            }
        }
        else
        {
            var start = new ProcessStartInfo(app, arguments);
            start.UseShellExecute = false;
            start.WorkingDirectory = Path.GetDirectoryName(app);
            Process.Start(start);
        }

        Watch(appRoot);
    }

    // Copies the program to a fixed place and puts a shortcut on the desktop
    static void Install()
    {
        string self = Application.ExecutablePath;
        string target = Path.Combine(folder, "ClaudeHebrew.exe");
        if (string.Equals(Path.GetFullPath(self), Path.GetFullPath(target), StringComparison.OrdinalIgnoreCase)) return;
        try { File.Copy(self, target, true); } catch { return; }

        try
        {
            string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
            string temp = Path.Combine(desktop, "ClaudeHebrew.lnk");
            string final = Path.Combine(desktop, Title + ".lnk");
            Type shellType = Type.GetTypeFromProgID("WScript.Shell");
            object shell = Activator.CreateInstance(shellType);
            object link = shellType.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { temp });
            Type linkType = link.GetType();
            linkType.InvokeMember("TargetPath", BindingFlags.SetProperty, null, link, new object[] { target });
            linkType.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, link, new object[] { folder });
            linkType.InvokeMember("IconLocation", BindingFlags.SetProperty, null, link, new object[] { target + ",0" });
            linkType.InvokeMember("Save", BindingFlags.InvokeMethod, null, link, null);
            if (File.Exists(final)) File.Delete(final);
            File.Move(temp, final);
        }
        catch { }
    }

    static string cached;

    static string FindClaude()
    {
        if (cached == null) cached = FindClaudeNow();
        return cached;
    }

    static string FindClaudeNow()
    {
        string custom = Environment.GetEnvironmentVariable("CLAUDE_HEBREW_APP");
        if (!string.IsNullOrEmpty(custom)) return File.Exists(custom) ? custom : null;

        string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string squirrel = Path.Combine(local, "AnthropicClaude");
        if (Directory.Exists(squirrel))
        {
            string newest = Directory.GetDirectories(squirrel, "app-*")
                .Select(dir => new { dir, version = ParseVersion(Path.GetFileName(dir).Substring(4)) })
                .Where(item => item.version != null && File.Exists(Path.Combine(item.dir, "claude.exe")))
                .OrderByDescending(item => item.version)
                .Select(item => Path.Combine(item.dir, "claude.exe"))
                .FirstOrDefault();
            if (newest != null) return newest;
        }
        string[] places =
        {
            Path.Combine(squirrel, "claude.exe"),
            Path.Combine(local, @"Programs\Claude\Claude.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Claude\Claude.exe")
        };
        string found = places.FirstOrDefault(File.Exists);
        if (found != null) return found;
        found = FindPackaged();
        if (found != null) return found;
        return FindRunning();
    }

    static string packageId;

    static string RunPowerShell(string command)
    {
        try
        {
            var info = new ProcessStartInfo("powershell.exe", "-NoProfile -NonInteractive -Command \"" + command.Replace("\"", "\\\"") + "\"");
            info.UseShellExecute = false;
            info.RedirectStandardOutput = true;
            info.CreateNoWindow = true;
            using (Process process = Process.Start(info))
            {
                string output = process.StandardOutput.ReadToEnd();
                process.WaitForExit(30000);
                return output;
            }
        }
        catch { return ""; }
    }

    // Closes every process of the desktop app, including the ones hiding in the background
    static void KillAll(string appRoot)
    {
        string root = appRoot.Replace("'", "''");
        RunPowerShell("Get-CimInstance Win32_Process | Where-Object { $_.ExecutablePath -and $_.ExecutablePath.StartsWith('" + root + "', 'OrdinalIgnoreCase') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }");
    }

    static string Diagnose(string appRoot)
    {
        string root = appRoot.Replace("'", "''");
        string output = RunPowerShell("Get-CimInstance Win32_Process | Where-Object { $_.ExecutablePath -and $_.ExecutablePath.StartsWith('" + root + "', 'OrdinalIgnoreCase') } | ForEach-Object { $_.CommandLine }");
        string[] lines = output.Split(new char[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries);
        if (lines.Length == 0) return "קלוד לא רץ.";
        bool withPort = lines.Any(line => line.Contains("remote-debugging-port"));
        return withPort ? "קלוד רץ עם הפתח, אבל לא ענה." : "קלוד רץ בלי הפתח שנתתי לו (נראה שהוא התעלם מההוראה).";
    }

    // The Store (MSIX) version of Claude
    static string FindPackaged()
    {
        try
        {
            var info = new ProcessStartInfo("powershell.exe",
                "-NoProfile -NonInteractive -Command \"Get-AppxPackage | Where-Object { $_.Name -like '*Claude*' -or $_.PackageFamilyName -like '*Claude*' } | ForEach-Object { $_.InstallLocation + '|' + $_.PackageFamilyName }\"");
            info.UseShellExecute = false;
            info.RedirectStandardOutput = true;
            info.CreateNoWindow = true;
            string output;
            using (Process process = Process.Start(info))
            {
                output = process.StandardOutput.ReadToEnd();
                process.WaitForExit(20000);
            }
            foreach (string line in output.Split(new char[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries))
            {
                string[] parts = line.Trim().Split(new char[] { '|' });
                if (parts.Length != 2 || !Directory.Exists(parts[0])) continue;
                string manifest = Path.Combine(parts[0], "AppxManifest.xml");
                if (!File.Exists(manifest)) continue;
                string xml = File.ReadAllText(manifest);
                var id = System.Text.RegularExpressions.Regex.Match(xml, "<Application\\s(?:[^>]*?\\s)?Id=\"([^\"]+)\"");
                var exe = System.Text.RegularExpressions.Regex.Match(xml, "<Application\\s(?:[^>]*?\\s)?Executable=\"([^\"]+)\"");
                if (!id.Success || !exe.Success) continue;
                string path = Path.Combine(parts[0], exe.Groups[1].Value.Replace('/', '\\'));
                packageId = parts[1] + "!" + id.Groups[1].Value;
                return path;
            }
        }
        catch { }
        return null;
    }

    // Claude is open right now, so take its location from the running program
    static string FindRunning()
    {
        foreach (string name in new[] { "Claude", "claude" })
        {
            foreach (Process process in Process.GetProcessesByName(name))
            {
                try
                {
                    string path = process.MainModule.FileName;
                    string lower = path.ToLowerInvariant();
                    if (lower.Contains(@"\.claude\") || lower.Contains("claude-code") || lower.Contains(@"\npm\")) continue;
                    return path;
                }
                catch { }
            }
        }
        return null;
    }

    static Version ParseVersion(string text)
    {
        Version version;
        return Version.TryParse(text, out version) ? version : null;
    }

    static string AppRoot(string app)
    {
        string dir = Path.GetDirectoryName(app);
        return Path.GetFileName(dir).StartsWith("app-", StringComparison.OrdinalIgnoreCase) ? Path.GetDirectoryName(dir) : dir;
    }

    // Only the desktop app, never Claude Code that may also be called claude.exe
    static List<Process> ClaudeProcesses(string appRoot)
    {
        string name = Path.GetFileNameWithoutExtension(FindClaude() ?? "claude");
        var list = new List<Process>();
        foreach (Process process in Process.GetProcessesByName(name))
        {
            try
            {
                if (process.MainModule.FileName.StartsWith(appRoot, StringComparison.OrdinalIgnoreCase)) list.Add(process);
            }
            catch { }
        }
        return list;
    }

    static int FreePort()
    {
        var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        int free = ((IPEndPoint)listener.LocalEndpoint).Port;
        listener.Stop();
        return free;
    }

    static string LoadScript()
    {
        string cache = Path.Combine(folder, "claude-hebrew.user.js");
        try
        {
            using (var client = new WebClient())
            {
                client.Encoding = Encoding.UTF8;
                string text = client.DownloadString(ScriptUrl + "?t=" + DateTime.UtcNow.Ticks);
                if (text.Contains("==UserScript==")) { File.WriteAllText(cache, text, Encoding.UTF8); return text; }
            }
        }
        catch { }
        return File.Exists(cache) ? File.ReadAllText(cache, Encoding.UTF8) : null;
    }

    // The translation script, with small stand-ins for the Tampermonkey functions it uses
    static string BuildPayload(string script)
    {
        return "(function () {\n" +
            "if (window.__claudeHebrewLoaded) return;\n" +
            "window.__claudeHebrewLoaded = true;\n" +
            "window.__claudeHebrewApp = true;\n" +
            "var calls = {}, next = 0;\n" +
            "window.__claudeHebrewReceive = function (id, status, text) {\n" +
            "  var call = calls[id]; if (!call) return; delete calls[id];\n" +
            "  if (status === 0) { if (call.onerror) call.onerror(); }\n" +
            "  else if (call.onload) call.onload({ status: status, responseText: text });\n" +
            "};\n" +
            "var GM_xmlhttpRequest = function (options) {\n" +
            "  var id = ++next; calls[id] = options;\n" +
            "  try { window.__claudeHebrewSend(JSON.stringify({ id: id, url: options.url })); }\n" +
            "  catch (error) { delete calls[id]; if (options.onerror) options.onerror(); }\n" +
            "};\n" +
            "var GM_registerMenuCommand = function () {};\n" +
            "var start = function () {\n" + script + "\n};\n" +
            "if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();\n" +
            "})();";
    }

    // Keeps adding the translation to every Claude window until Claude is closed
    static void Watch(string appRoot)
    {
        DateTime began = DateTime.Now;
        DateTime lastSeen = DateTime.Now;
        bool reached = false;
        while (true)
        {
            Thread.Sleep(1500);
            List<Dictionary<string, object>> pages = ListPages();
            if (pages != null)
            {
                reached = true;
                lastSeen = DateTime.Now;
                foreach (var page in pages) TryAttach(page);
            }
            else if (!reached && DateTime.Now - began > TimeSpan.FromSeconds(60))
            {
                Show("קלוד נפתח, אבל לא הצלחתי להוסיף לו את התרגום. ייתכן שהאפליקציה חוסמת את זה.\n\n" + Diagnose(appRoot), MessageBoxIcon.Warning);
                return;
            }
            else if (reached && DateTime.Now - lastSeen > TimeSpan.FromSeconds(10))
            {
                return; // Claude was closed
            }
        }
    }

    static List<Dictionary<string, object>> ListPages()
    {
        try
        {
            var request = (HttpWebRequest)WebRequest.Create("http://127.0.0.1:" + port + "/json/list");
            request.Timeout = 3000;
            request.Proxy = null;
            using (var response = request.GetResponse())
            using (var reader = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
            {
                var items = Json.Deserialize<object[]>(reader.ReadToEnd());
                return items.OfType<Dictionary<string, object>>().ToList();
            }
        }
        catch
        {
            return null;
        }
    }

    static void TryAttach(Dictionary<string, object> page)
    {
        object id, url, socket;
        if (!page.TryGetValue("id", out id) || !page.TryGetValue("url", out url) ||
            !page.TryGetValue("webSocketDebuggerUrl", out socket)) return;
        if (!(url as string ?? "").StartsWith(PageFilter, StringComparison.OrdinalIgnoreCase)) return;
        lock (AttachedLock)
        {
            if (!Attached.Add((string)id)) return;
        }
        Task.Run(() => Session((string)id, (string)socket));
    }

    static async Task Session(string id, string address)
    {
        var socket = new ClientWebSocket();
        var sendLock = new SemaphoreSlim(1, 1);
        int counter = 0;
        Func<string, object, Task> send = async (method, parameters) =>
        {
            string message = Json.Serialize(new Dictionary<string, object>
            {
                { "id", Interlocked.Increment(ref counter) }, { "method", method }, { "params", parameters }
            });
            byte[] bytes = Encoding.UTF8.GetBytes(message);
            await sendLock.WaitAsync();
            try { await socket.SendAsync(new ArraySegment<byte>(bytes), WebSocketMessageType.Text, true, CancellationToken.None); }
            finally { sendLock.Release(); }
        };

        try
        {
            await socket.ConnectAsync(new Uri(address), CancellationToken.None);
            await send("Runtime.addBinding", new Dictionary<string, object> { { "name", "__claudeHebrewSend" } });
            await send("Page.enable", new Dictionary<string, object>());
            await send("Page.addScriptToEvaluateOnNewDocument", new Dictionary<string, object> { { "source", payload } });
            await send("Runtime.evaluate", new Dictionary<string, object> { { "expression", payload } });

            var buffer = new byte[65536];
            while (socket.State == WebSocketState.Open)
            {
                var stream = new MemoryStream();
                WebSocketReceiveResult result;
                do
                {
                    result = await socket.ReceiveAsync(new ArraySegment<byte>(buffer), CancellationToken.None);
                    if (result.MessageType == WebSocketMessageType.Close) return;
                    stream.Write(buffer, 0, result.Count);
                } while (!result.EndOfMessage);

                var message = Json.DeserializeObject(Encoding.UTF8.GetString(stream.ToArray())) as Dictionary<string, object>;
                object method;
                if (message == null || !message.TryGetValue("method", out method) || (string)method != "Runtime.bindingCalled") continue;
                var parameters = message["params"] as Dictionary<string, object>;
                if (parameters == null || (parameters["name"] as string) != "__claudeHebrewSend") continue;
                var call = Json.DeserializeObject(parameters["payload"] as string) as Dictionary<string, object>;
                if (call == null) continue;
                object callId = call["id"];
                string target = call["url"] as string;
                var task = Task.Run(async () =>
                {
                    int status;
                    string text = Fetch(target, out status);
                    string expression = "window.__claudeHebrewReceive(" + Json.Serialize(callId) + "," + status + "," + Json.Serialize(text) + ")";
                    try { await send("Runtime.evaluate", new Dictionary<string, object> { { "expression", expression } }); } catch { }
                });
            }
        }
        catch { }
        finally
        {
            lock (AttachedLock) { Attached.Remove(id); }
            try { socket.Dispose(); } catch { }
        }
    }

    // Only the translation service and the update address may be reached
    static string Fetch(string url, out int status)
    {
        status = 0;
        Uri uri;
        if (!Uri.TryCreate(url, UriKind.Absolute, out uri) || uri.Scheme != "https") return "";
        if (uri.Host != "translate.googleapis.com" && uri.Host != "raw.githubusercontent.com") return "";
        string fake = Environment.GetEnvironmentVariable("CLAUDE_HEBREW_FAKE_TRANSLATE");
        if (fake != null && uri.Host == "translate.googleapis.com")
        {
            string query = Uri.UnescapeDataString(uri.Query.Substring(uri.Query.IndexOf("&q=") + 3));
            status = 200;
            return Json.Serialize(new object[] { new object[] { new object[] { fake + query, query } } });
        }
        try
        {
            var request = (HttpWebRequest)WebRequest.Create(uri);
            request.Timeout = 15000;
            using (var response = (HttpWebResponse)request.GetResponse())
            using (var reader = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
            {
                status = (int)response.StatusCode;
                return reader.ReadToEnd();
            }
        }
        catch (WebException error)
        {
            var response = error.Response as HttpWebResponse;
            if (response != null) status = (int)response.StatusCode;
            return "";
        }
        catch
        {
            return "";
        }
    }
}
