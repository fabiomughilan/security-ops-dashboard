const { db } = require('./database');

console.log('Seeding database...');

// Clear existing data
db.exec(`DELETE FROM incidents; DELETE FROM changes; DELETE FROM knowledge_articles; DELETE FROM handovers;`);

// Incidents
const incStmt = db.prepare(`
  INSERT INTO incidents (ticket_id, title, description, priority, status, category, assigned_to, created_by, sla_due, sla_breached)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const now = new Date();
const ago = (h) => new Date(now - h * 3600000).toISOString().replace('T',' ').slice(0,19);
const future = (h) => new Date(now.getTime() + h * 3600000).toISOString().replace('T',' ').slice(0,19);

const incidents = [
  ['INC-0001','Firewall FW-PROD-01 dropping all inbound HTTPS traffic','All clients unable to reach HTTPS services. BGP session still up. Suspected ACL misconfiguration.','Critical','In Progress','Firewall','Fabio M.','John D.',ago(2),1],
  ['INC-0002','Intermittent connectivity to DMZ segment','Random packet drops observed between DMZ and internal VLAN 100. Traceroute shows loss at core switch.','High','New','Network','Unassigned','Sarah K.',future(6),0],
  ['INC-0003','VPN users unable to authenticate after AD password reset','10 users reporting VPN auth failure post-password reset. RADIUS logs show reject from AD.','High','In Progress','Access','Fabio M.','Mike T.',future(4),0],
  ['INC-0004','SSL certificate expired on monitoring portal','Browser warning on internal monitoring dashboard. Certificate expired yesterday.','Medium','New','Security','Unassigned','Lisa P.',future(20),0],
  ['INC-0005','Server SVR-DB-02 high CPU utilization 95%','Database server CPU has been above 90% for 3 hours. No scheduled jobs running. Possible runaway query.','High','In Progress','Server','Priya S.','Alert System',future(2),0],
  ['INC-0006','IDS alert: port scan detected from 192.168.50.100','Multiple IDS alerts triggered for sequential port scanning originating from internal IP.','Critical','New','Security','Fabio M.','IDS Alert',future(1),0],
  ['INC-0007','Scheduled backup job failed for SVR-FILE-01','Nightly backup job failed with error code 0x8007003. Backup agent logs show timeout.','Low','Resolved','Server','Priya S.','Backup System',ago(1),0],
  ['INC-0008','NTP sync failure on FW-BRANCH-03','Branch firewall losing time sync. Drift detected: 300 seconds. May cause certificate validation issues.','Low','Closed','Firewall','John D.','Monitoring',ago(5),0],
];
incidents.forEach(i => incStmt.run(...i));

// Changes
const chgStmt = db.prepare(`
  INSERT INTO changes (change_id, title, description, type, status, risk_level, device, created_by, scheduled_at, rollback_plan)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const changes = [
  ['CHG-0001','Upgrade Palo Alto PAN-OS from 10.2.3 to 10.2.7','Apply security patches included in PAN-OS 10.2.7. Addresses 3 CVEs. Maintenance window required.','Normal','Approved','Medium','FW-PROD-01','Fabio M.',future(48),'Downgrade to 10.2.3 from backup image if issues arise.'],
  ['CHG-0002','Add firewall rule to allow SFTP from partner IP 203.0.113.50','New business requirement: allow SFTP (port 22) from partner IP to DMZ SFTP server 10.1.2.50.','Standard','Submitted','Low','FW-PROD-01','Sarah K.',future(24),'Remove the added rule.'],
  ['CHG-0003','Replace SSL certificate on web proxy','Install new 2-year certificate before expiry. CSR already generated and signed by internal CA.','Standard','Implementing','Low','PROXY-01','Mike T.',null,'Restore previous certificate from keystore backup.'],
  ['CHG-0004','Emergency: Block malicious IP range 198.51.100.0/24','Threat intel feed flagged this range for active C2 activity. Block inbound and outbound.','Emergency','Completed','Low','FW-PROD-01','Fabio M.',ago(2),'Remove the block rule if false positive confirmed.'],
];
changes.forEach(c => chgStmt.run(...c));

// Knowledge Articles
const kbStmt = db.prepare(`
  INSERT INTO knowledge_articles (title, content, category, tags, author, views)
  VALUES (?, ?, ?, ?, ?, ?)
`);
const articles = [
  [
    'How to clear ARP cache on Cisco ASA',
    `Use this procedure when ARP table corruption is suspected.\n\nSteps:\n1. SSH to the firewall: ssh admin@<fw-ip>\n2. Enter privileged mode: enable\n3. View current ARP table: show arp\n4. Clear all ARP entries: clear arp\n5. Verify: show arp (table should be repopulating)\n\nNote: Clearing ARP will briefly interrupt traffic. Schedule during low-traffic window.`,
    'Firewall','cisco, asa, arp, troubleshoot','Fabio M.',42
  ],
  [
    'VPN Authentication Failure — RADIUS Troubleshooting',
    `Common causes and resolution steps for VPN auth failures.\n\n1. Check RADIUS server connectivity from firewall:\n   test aaa-server authentication RADIUS host <ip> username <user> password <pw>\n\n2. Verify shared secret matches on both firewall and RADIUS server.\n\n3. Check RADIUS server logs for reject reasons (AD lockout, wrong group, etc.)\n\n4. If AD password recently changed, ensure RADIUS proxy has updated credentials.\n\n5. Confirm user is in the correct VPN group in Active Directory.`,
    'Access Management','vpn, radius, ad, authentication','Sarah K.',35
  ],
  [
    'SLA Response Times — ITIL Reference',
    `Standard SLA response and resolution targets:\n\nPriority | Response Time | Resolution Time\n---------|---------------|----------------\nCritical | 15 minutes    | 4 hours\nHigh     | 30 minutes    | 8 hours\nMedium   | 2 hours       | 24 hours\nLow      | 4 hours       | 72 hours\n\nEscalation Path:\nL1 → L2 (after 50% of resolution time elapsed)\nL2 → L3 (at 75% elapsed)\nL3 → Vendor (Critical only, at 90% elapsed)`,
    'SOP','sla, itil, escalation','Fabio M.',88
  ],
  [
    'Shift Handover Checklist',
    `Complete these checks before every shift handover:\n\n[ ] Review all open incidents and update status/notes\n[ ] Check monitoring dashboards for any active alerts\n[ ] Confirm scheduled maintenance windows for next shift\n[ ] Document any in-progress troubleshooting steps\n[ ] Hand over critical/high incidents verbally to incoming engineer\n[ ] Update handover report in SOC Dashboard\n[ ] Verify all SLA timers — escalate anything approaching breach\n[ ] Check firewall/IDS alert queue — no alerts left unacknowledged`,
    'SOP','handover, shift, checklist','Mike T.',61
  ],
  [
    'Responding to IDS Port Scan Alerts',
    `When IDS triggers a port scan alert:\n\n1. Identify source IP from alert details\n2. Check if IP is internal or external:\n   - Internal: Investigate the host (possible malware/misconfigured scanner)\n   - External: Block at perimeter firewall immediately\n\n3. For internal IP:\n   a. Contact asset owner\n   b. Isolate from network if warranted\n   c. Raise Critical incident\n\n4. Document: source IP, targeted IPs/ports, timestamp, action taken\n\n5. For confirmed malicious: raise Change Request to block the IP permanently`,
    'Security','ids, ips, port scan, threat','Priya S.',29
  ],
];
articles.forEach(a => kbStmt.run(...a));

// Handovers
db.prepare(`
  INSERT INTO handovers (shift, shift_date, engineer, summary, open_incidents, pending_actions, notes)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`).run(
  'Morning', new Date().toISOString().slice(0,10), 'John D.',
  'Relatively quiet shift. Resolved backup failure on SVR-FILE-01. INC-0001 escalated to L2 — firewall team engaged. Monitoring INC-0003 for VPN users.',
  JSON.stringify(['INC-0001','INC-0002','INC-0003','INC-0006']),
  'Monitor INC-0001 closely — SLA breached. Firewall team has a call at 14:00. INC-0006 — investigate source IP 192.168.50.100.',
  'CHG-0003 implementation started by Mike T. — expected completion by EOD.'
);

console.log('Done! Database seeded with sample data.');
