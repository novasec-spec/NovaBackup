import fetch from "node-fetch";
import fs from "fs";
import cron from "node-cron";

class NotificationManager {
  constructor() {
    this.logFile = "notification_logs.json";
    this.recipients = [
      {
        name: "Alice",
        token: "ExponentPushToken[QJkkc5DRJsi0tNAV9jpzWJ]",
        active: true
      }
    ];
    this.loadLogs();
  }

  loadLogs() {
    if (fs.existsSync(this.logFile)) {
      const data = fs.readFileSync(this.logFile, "utf8");
      this.logs = JSON.parse(data);
    } else {
      this.logs = [];
    }
  }

  saveLogs() {
    fs.writeFileSync(this.logFile, JSON.stringify(this.logs, null, 2));
  }

  logNotification(recipientName, status, message, response = null) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      recipient: recipientName,
      status: status,
      message: message,
      response: response,
    };
    this.logs.push(logEntry);
    this.saveLogs();
    
    // Keep only last 1000 logs
    if (this.logs.length > 1000) {
      this.logs = this.logs.slice(-1000);
    }
  }

  async sendNotification(options = {}) {
    const {
      to = null,
      title = "💖 Love Reminder",
      body = "Just a reminder that you're loved and appreciated! ❤️",
      sound = "default",
      badge = 1,
      priority = "high",
      ttl = 3600, // Time to live in seconds
    } = options;

    let targetRecipients = this.recipients;
    
    if (to) {
      targetRecipients = this.recipients.filter(r => r.token === to || r.name === to);
    }

    const results = [];

    for (const recipient of targetRecipients) {
      if (!recipient.active) {
        this.logNotification(recipient.name, "skipped", "Recipient inactive");
        continue;
      }

      const message = {
        to: recipient.token,
        sound: sound,
        title: title,
        body: body,
        badge: badge,
        priority: priority,
        ttl: ttl,
        channelId: "love_reminders", // For Android channels
        data: {
          type: "love_reminder",
          timestamp: new Date().toISOString(),
        },
      };

      try {
        const response = await fetch("https://exp.host/--/api/v2/push/send", {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(message),
        });

        const responseData = await response.json();
        
        if (response.ok && responseData.data?.[0]?.status === "ok") {
          console.log(`✅ Notification sent to ${recipient.name} 🚀`);
          this.logNotification(recipient.name, "success", body, responseData);
          results.push({ recipient: recipient.name, success: true, data: responseData });
        } else {
          console.error(`❌ Failed to send to ${recipient.name}:`, responseData);
          this.logNotification(recipient.name, "failed", body, responseData);
          results.push({ recipient: recipient.name, success: false, error: responseData });
          
          // Disable invalid tokens
          if (responseData.data?.[0]?.details?.error === "DeviceNotRegistered") {
            recipient.active = false;
            console.warn(`⚠️ Token for ${recipient.name} appears invalid, disabling`);
          }
        }
      } catch (error) {
        console.error(`❌ Network error for ${recipient.name}:`, error.message);
        this.logNotification(recipient.name, "error", body, error.message);
        results.push({ recipient: recipient.name, success: false, error: error.message });
      }
    }

    return results;
  }

  async sendLoveReminder() {
    const messages = [
      "Good morning! Just wanted to remind you you're loved ❤️",
      "Thinking of you! Hope you're having a wonderful day ✨",
      "You're amazing and don't let anyone tell you otherwise! 🌟",
      "Just a random thought: You're appreciated more than you know 💫",
      "Sending you a virtual hug! 🤗",
      "Remember to take care of yourself today 💕",
      "You make the world a better place just by being in it 🌍",
    ];
    
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    return await this.sendNotification({
      title: this.getRandomTitle(),
      body: randomMessage,
    });
  }

  getRandomTitle() {
    const titles = [
      "💖 Love Reminder",
      "✨ Thought of You",
      "🌟 You're Amazing",
      "💫 Just Because",
      "❤️ Warm Wishes",
    ];
    return titles[Math.floor(Math.random() * titles.length)];
  }

  addRecipient(name, token) {
    this.recipients.push({
      name: name,
      token: token,
      active: true,
    });
    console.log(`✅ Added ${name} to recipients`);
  }

  removeRecipient(name) {
    this.recipients = this.recipients.filter(r => r.name !== name);
    console.log(`❌ Removed ${name} from recipients`);
  }

  listRecipients() {
    console.log("\n📱 Active Recipients:");
    this.recipients.forEach(r => {
      console.log(`  - ${r.name} (${r.active ? "✅ Active" : "❌ Inactive"})`);
    });
  }

  async getNotificationStatus() {
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    
    const recentLogs = this.logs.filter(log => new Date(log.timestamp) > lastWeek);
    const successCount = recentLogs.filter(log => log.status === "success").length;
    const failCount = recentLogs.filter(log => log.status === "failed" || log.status === "error").length;
    
    console.log("\n📊 Notification Stats (Last 7 days):");
    console.log(`  ✅ Success: ${successCount}`);
    console.log(`  ❌ Failed: ${failCount}`);
    console.log(`  📝 Total: ${recentLogs.length}`);
    
    return { successCount, failCount, total: recentLogs.length };
  }
}

// Initialize the notification manager
const notificationManager = new NotificationManager();

// Enhanced notification function with more features
async function sendEnhancedNotification() {
  console.log("🚀 Enhanced Notification System Started\n");
  
  // Show current recipients
  notificationManager.listRecipients();
  
  // Send a love reminder to all active recipients
  const results = await notificationManager.sendLoveReminder();
  
  // Show stats
  await notificationManager.getNotificationStatus();
  
  // Example of sending a custom notification
  // await notificationManager.sendNotification({
  //   title: "🌸 Special Message",
  //   body: "Having a great day thinking about you! ✨",
  //   badge: 2,
  //   priority: "normal"
  // });
  
  return results;
}

// Schedule daily notifications (requires node-cron package)
function scheduleDailyReminders(hour = 9, minute = 0) {
  // Schedule for every day at specified time
  cron.schedule(`${minute} ${hour} * * *`, async () => {
    console.log(`\n⏰ Sending scheduled reminder for ${new Date().toLocaleString()}`);
    await notificationManager.sendLoveReminder();
  });
  
  console.log(`📅 Daily reminders scheduled for ${hour}:${minute.toString().padStart(2, '0')}`);
}

// Schedule multiple times per day
function scheduleMultipleReminders() {
  // Morning reminder (9 AM)
  scheduleDailyReminders(9, 0);
  
  // Afternoon reminder (2 PM)
  scheduleDailyReminders(14, 0);
  
  // Evening reminder (8 PM)
  scheduleDailyReminders(20, 0);
}

// Usage examples:
// 1. Send a single notification
// sendEnhancedNotification();

// 2. Add a new recipient
// notificationManager.addRecipient("Bob", "ExponentPushToken[xyz123]");

// 3. Send custom notification to specific person
// notificationManager.sendNotification({
//   to: "Alice",
//   title: "🎉 Special Surprise",
//   body: "Guess what? I have something planned for you! 💝"
// });

// 4. Schedule daily reminders (uncomment to enable)
// scheduleMultipleReminders();

// 5. Just send the notification now
sendEnhancedNotification();

export default notificationManager;
