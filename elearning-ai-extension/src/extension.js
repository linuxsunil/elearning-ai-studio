const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

let claudeMdContent = '';

function activate(context) {
  loadClaudeMd();

  const provider = new ElearningPanelProvider(context.extensionUri);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('elearning.panel', provider, {
      webviewOptions: { retainContextWhenHidden: true }
    })
  );

  const cmds = [
    ['elearning.generateStoryboard', 'storyboard'],
    ['elearning.validateXapi',       'xapi'],
    ['elearning.checkScorm',         'scorm'],
    ['elearning.reviewPR',           'pr'],
    ['elearning.pickTheory',         'theory'],
    ['elearning.writeObjectives',    'objectives'],
    ['elearning.generateAssessment', 'assessment'],
  ];

  cmds.forEach(function(pair) {
    context.subscriptions.push(
      vscode.commands.registerCommand(pair[0], function() {
        runCommand(pair[1], provider);
      })
    );
  });

  context.subscriptions.push(
    vscode.commands.registerCommand('elearning.setApiKeys', setApiKeys)
  );

  var watcher = vscode.workspace.createFileSystemWatcher('**/CLAUDE.md');
  watcher.onDidChange(loadClaudeMd);
  watcher.onDidCreate(loadClaudeMd);
  context.subscriptions.push(watcher);
}

function loadClaudeMd() {
  var folders = vscode.workspace.workspaceFolders;
  if (!folders) return;
  var claudePath = path.join(folders[0].uri.fsPath, 'CLAUDE.md');
  if (fs.existsSync(claudePath)) {
    claudeMdContent = fs.readFileSync(claudePath, 'utf8');
    vscode.window.setStatusBarMessage('$(book) CLAUDE.md loaded', 3000);
  } else {
    claudeMdContent = '';
    vscode.window.setStatusBarMessage('$(warning) CLAUDE.md not found', 5000);
  }
}

function runCommand(type, provider) {
  var editor = vscode.window.activeTextEditor;
  var fileContent = editor ? editor.document.getText() : '';

  var prompts = {
    storyboard:  'Generate a storyboard following the slide template in CLAUDE.md Section 2.3. Apply the most appropriate learning theory from Section 3.0. Ask me for course title, module number, and number of slides.',
    xapi:        'Validate this xAPI statement against CLAUDE.md Section 4. Report issues as BLOCKER/WARNING/SUGGESTION.\n\nContent:\n' + fileContent,
    scorm:       'Check this SCORM manifest against CLAUDE.md Section 5. Report issues as BLOCKER/WARNING/SUGGESTION.\n\nContent:\n' + fileContent,
    pr:          'Run the full PR review from CLAUDE.md Section 7 on this content. Report all findings as BLOCKER/WARNING/SUGGESTION.\n\nContent:\n' + fileContent,
    theory:      'Using the learning theory library in CLAUDE.md Section 3.0, recommend the best primary and secondary theories. Ask me about the performance gap, audience, and delivery context.',
    objectives:  'Write learning objectives following CLAUDE.md Section 3.2 Blooms verbs and Section 3.3 rules. Ask me for the topic, cognitive level, and audience.',
    assessment:  'Generate MCQ assessment items following CLAUDE.md Section 3.5 rules. Include correct and corrective feedback. Ask me for the learning objective and difficulty.',
  };

  var message = prompts[type];
  if (!message) return;

  if (provider._view) {
    provider._view.webview.postMessage({ type: 'newPrompt', prompt: message, claudeMd: claudeMdContent });
    vscode.commands.executeCommand('elearning.panel.focus');
  } else {
    vscode.window.showWarningMessage('Please open the eLearning AI Studio sidebar first.');
  }
}

async function setApiKeys() {
  var config = vscode.workspace.getConfiguration('elearning');
  var provider = await vscode.window.showQuickPick(['anthropic', 'gemini', 'openai'], { placeHolder: 'Select AI provider' });
  if (!provider) return;
  var key = await vscode.window.showInputBox({ prompt: 'Enter your ' + provider + ' API key', password: true });
  if (!key) return;
  var keyMap = { anthropic: 'anthropicKey', gemini: 'geminiKey', openai: 'openaiKey' };
  await config.update(keyMap[provider], key, vscode.ConfigurationTarget.Global);
  await config.update('provider', provider, vscode.ConfigurationTarget.Global);
  vscode.window.showInformationMessage('API key saved for ' + provider);
}

class ElearningPanelProvider {
  constructor(extensionUri) {
    this.extensionUri = extensionUri;
    this._view = null;
  }

  resolveWebviewView(webviewView) {
    this._view = webviewView;
    webviewView.webview.options = { enableScripts: true };
    webviewView.webview.html = getHtml();

    webviewView.webview.onDidReceiveMessage(async function(msg) {
      if (msg.type === 'send') {
        var response = await callAI(msg.prompt);
        webviewView.webview.postMessage({ type: 'response', text: response });
      }
      if (msg.type === 'insert') {
        var editor = vscode.window.activeTextEditor;
        if (editor) {
          editor.edit(function(edit) { edit.insert(editor.selection.active, msg.text); });
        }
      }
      if (msg.type === 'getConfig') {
        var config = vscode.workspace.getConfiguration('elearning');
        webviewView.webview.postMessage({
          type: 'config',
          provider: config.get('provider') || 'anthropic',
          claudeMd: claudeMdContent,
          hasKey: !!(config.get('anthropicKey') || config.get('geminiKey') || config.get('openaiKey'))
        });
      }
      if (msg.type === 'openSettings') {
        setApiKeys();
      }
    });

    setTimeout(function() {
      var config = vscode.workspace.getConfiguration('elearning');
      webviewView.webview.postMessage({
        type: 'config',
        provider: config.get('provider') || 'anthropic',
        claudeMd: claudeMdContent,
        hasKey: !!(config.get('anthropicKey') || config.get('geminiKey') || config.get('openaiKey'))
      });
    }, 800);
  }
}

async function callAI(prompt) {
  var config = vscode.workspace.getConfiguration('elearning');
  var provider = config.get('provider') || 'anthropic';
  var system = buildSystem();

  try {
    if (provider === 'anthropic') {
      return await callAnthropic(prompt, system, config.get('anthropicKey'));
    } else if (provider === 'gemini') {
      return await callGemini(prompt, system, config.get('geminiKey'));
    } else {
      return await callOpenAI(prompt, system, config.get('openaiKey'));
    }
  } catch(e) {
    return 'Error: ' + e.message;
  }
}

function buildSystem() {
  return 'You are an expert Instructional Designer assistant in VS Code.\n' +
    'Follow all rules in CLAUDE.md.\n' +
    'Use revised Blooms verbs only. Never use "understand" or "know".\n' +
    'Flag invented stats as [NEEDS SME VERIFICATION].\n' +
    'Use British English. Report review issues as BLOCKER / WARNING / SUGGESTION.\n\n' +
    '--- CLAUDE.md ---\n' + claudeMdContent + '\n--- END ---';
}

async function callAnthropic(prompt, system, apiKey) {
  if (!apiKey) throw new Error('No Anthropic key. Run eLearning: Set API Keys.');
  var res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 4096, system: system, messages: [{ role: 'user', content: prompt }] })
  });
  var data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.content[0].text;
}

async function callGemini(prompt, system, apiKey) {
  if (!apiKey) throw new Error('No Gemini key. Run eLearning: Set API Keys.');
  var res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + apiKey, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system_instruction: { parts: [{ text: system }] }, contents: [{ parts: [{ text: prompt }] }] })
  });
  var data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.candidates[0].content.parts[0].text;
}

async function callOpenAI(prompt, system, apiKey) {
  if (!apiKey) throw new Error('No OpenAI key. Run eLearning: Set API Keys.');
  var res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
    body: JSON.stringify({ model: 'gpt-4o', max_tokens: 4096, messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }] })
  });
  var data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.choices[0].message.content;
}

function getHtml() {
  return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<style>' +
    '*{box-sizing:border-box;margin:0;padding:0}' +
    'body{font-family:var(--vscode-font-family);font-size:var(--vscode-font-size);color:var(--vscode-foreground);background:var(--vscode-sideBar-background);display:flex;flex-direction:column;height:100vh;overflow:hidden}' +
    '.hdr{padding:8px 12px;border-bottom:1px solid var(--vscode-sideBarSectionHeader-border);background:var(--vscode-sideBarSectionHeader-background);display:flex;justify-content:space-between;align-items:center}' +
    '.title{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em}' +
    '.badge{font-size:10px;padding:2px 7px;border-radius:10px;background:var(--vscode-badge-background);color:var(--vscode-badge-foreground);cursor:pointer}' +
    '.btns{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:8px 12px;border-bottom:1px solid var(--vscode-sideBarSectionHeader-border)}' +
    '.btn{font-size:11px;padding:5px 8px;border:none;border-radius:3px;background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);cursor:pointer;text-align:left}' +
    '.btn:hover{background:var(--vscode-button-secondaryHoverBackground)}' +
    '.btn.full{grid-column:span 2;background:var(--vscode-button-background);color:var(--vscode-button-foreground)}' +
    '.btn.full:hover{background:var(--vscode-button-hoverBackground)}' +
    '.theory{padding:6px 12px;border-bottom:1px solid var(--vscode-sideBarSectionHeader-border)}' +
    '.tlabel{font-size:10px;text-transform:uppercase;color:var(--vscode-descriptionForeground);margin-bottom:4px}' +
    'select{width:100%;font-size:11px;padding:4px;background:var(--vscode-dropdown-background);color:var(--vscode-dropdown-foreground);border:1px solid var(--vscode-dropdown-border);border-radius:3px}' +
    '.chat{flex:1;overflow-y:auto;padding:8px 12px;display:flex;flex-direction:column;gap:8px}' +
    '.msg{border-radius:4px;padding:8px;font-size:12px;line-height:1.5;white-space:pre-wrap;word-break:break-word}' +
    '.user{background:var(--vscode-inputOption-activeBackground);align-self:flex-end;max-width:90%}' +
    '.ai{background:var(--vscode-editor-inactiveSelectionBackground);align-self:flex-start;max-width:100%}' +
    '.sys{color:var(--vscode-descriptionForeground);font-size:11px;text-align:center;padding:4px}' +
    '.ibtn{margin-top:6px;font-size:10px;padding:3px 8px;background:var(--vscode-button-secondaryBackground);color:var(--vscode-button-secondaryForeground);border:none;border-radius:3px;cursor:pointer;display:block}' +
    '.spin{display:none;padding:8px 12px;font-size:11px;color:var(--vscode-descriptionForeground)}' +
    '.spin.on{display:block}' +
    '.inp{border-top:1px solid var(--vscode-sideBarSectionHeader-border);padding:8px 12px;display:flex;gap:6px;align-items:flex-end}' +
    'textarea{flex:1;font-family:var(--vscode-font-family);font-size:12px;resize:none;padding:6px;background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border);border-radius:3px;min-height:52px;max-height:100px}' +
    '.sbtn{padding:6px 12px;background:var(--vscode-button-background);color:var(--vscode-button-foreground);border:none;border-radius:3px;cursor:pointer;align-self:flex-end}' +
    '.sbtn:disabled{opacity:.5}' +
    '.status{font-size:10px;color:var(--vscode-descriptionForeground);padding:3px 12px 4px;border-top:1px solid var(--vscode-sideBarSectionHeader-border)}' +
    '.ok{color:#89d185}.warn{color:#cca700}' +
    '.bl{color:#f48771;font-weight:600}.wa{color:#cca700;font-weight:600}.su{color:#4fc1ff;font-weight:600}' +
    '</style></head><body>' +
    '<div class="hdr"><span class="title">eLearning AI Studio</span><span class="badge" id="badge" onclick="openSettings()">anthropic</span></div>' +
    '<div class="btns">' +
    '<button class="btn full" onclick="qa(\'storyboard\')">📋 Generate Storyboard</button>' +
    '<button class="btn" onclick="qa(\'objectives\')">🎯 Write Objectives</button>' +
    '<button class="btn" onclick="qa(\'assessment\')">📝 Assessment Items</button>' +
    '<button class="btn" onclick="qa(\'theory\')">🧠 Pick Theory</button>' +
    '<button class="btn" onclick="qa(\'xapi\')">📡 Validate xAPI</button>' +
    '<button class="btn" onclick="qa(\'scorm\')">📦 Check SCORM</button>' +
    '<button class="btn full" onclick="qa(\'pr\')">🔍 Run PR Review</button>' +
    '</div>' +
    '<div class="theory"><div class="tlabel">Apply theory to next prompt</div>' +
    '<select id="tpick" onchange="setT()">' +
    '<option value="">— No theory filter —</option>' +
    '<optgroup label="Behavioural"><option>Classical Conditioning (Pavlov)</option><option>Operant Conditioning (Skinner)</option><option>Social Learning Theory (Bandura)</option><option>Behaviour Modification</option><option>Programmed Instruction</option></optgroup>' +
    '<optgroup label="Cognitive"><option>Cognitive Load Theory (Sweller)</option><option>Schema Theory</option><option>Dual Coding Theory (Paivio)</option><option>Multimedia Learning (Mayer)</option><option>Elaboration Theory</option><option>Metacognition (Flavell)</option></optgroup>' +
    '<optgroup label="Constructivist"><option>Constructivism (Piaget)</option><option>Social Constructivism (Vygotsky)</option><option>Experiential Learning (Kolb)</option><option>Situated Learning</option><option>Problem-Based Learning</option></optgroup>' +
    '<optgroup label="Humanistic"><option>Andragogy (Knowles)</option><option>Transformative Learning (Mezirow)</option><option>Self-Determination Theory</option><option>Heutagogy</option></optgroup>' +
    '<optgroup label="Motivation"><option>ARCS Model (Keller)</option><option>Flow Theory</option><option>Self-Efficacy Theory (Bandura)</option><option>Goal-Setting Theory</option></optgroup>' +
    '<optgroup label="ID Models"><option>ADDIE</option><option>SAM (Allen)</option><option>Gagnes Nine Events</option><option>Blooms Taxonomy</option><option>Merrills Principles</option><option>Kirkpatrick Model</option><option>Action Mapping (Cathy Moore)</option><option>UDL</option><option>Spaced Practice</option><option>Retrieval Practice</option></optgroup>' +
    '</select></div>' +
    '<div class="chat" id="chat"><div class="msg sys">Ready. Select an action or type below.</div></div>' +
    '<div class="spin" id="spin">Thinking...</div>' +
    '<div class="inp"><textarea id="inp" placeholder="Ask anything about your eLearning content..." onkeydown="hk(event)"></textarea><button class="sbtn" id="sbtn" onclick="send()">Send</button></div>' +
    '<div class="status" id="st">Initialising...</div>' +
    '<script>' +
    'var vscode=acquireVsCodeApi(),cMd="",theory="",busy=false;' +
    'var qp={' +
    'storyboard:"Generate a storyboard following the slide template in CLAUDE.md Section 2.3. Apply the most appropriate learning theory from Section 3.0. Ask me for course title, module number, and number of slides.",' +
    'objectives:"Write learning objectives following CLAUDE.md Section 3.2 Blooms verbs and Section 3.3 rules. Ask me for the topic, cognitive level, and audience.",' +
    'assessment:"Generate MCQ assessment items following CLAUDE.md Section 3.5 rules. Include correct and corrective feedback. Ask me for the learning objective and difficulty.",' +
    'theory:"Using the learning theory library in CLAUDE.md Section 3.0, recommend the best primary and secondary theories. Ask me about the performance gap, audience, and delivery context.",' +
    'xapi:"Validate the xAPI statement in the active editor against CLAUDE.md Section 4. Report issues as BLOCKER / WARNING / SUGGESTION.",' +
    'scorm:"Check the SCORM manifest in the active editor against CLAUDE.md Section 5. Report issues as BLOCKER / WARNING / SUGGESTION.",' +
    'pr:"Run the full PR review from CLAUDE.md Section 7 on the active file. Report all findings as BLOCKER / WARNING / SUGGESTION."' +
    '};' +
    'function setT(){theory=document.getElementById("tpick").value;setSt(theory?"Theory: "+theory:"Ready","");}' +
    'function qa(t){var p=qp[t];if(!p)return;document.getElementById("inp").value=p;send();}' +
    'function hk(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}' +
    'function send(){' +
    'var el=document.getElementById("inp");' +
    'var p=el.value.trim();' +
    'if(!p||busy)return;' +
    'var fp=theory?"Apply theory: "+theory+". "+p:p;' +
    'addMsg(p,"user");el.value="";setB(true);' +
    'vscode.postMessage({type:"send",prompt:fp});' +
    '}' +
    'function addMsg(t,r){' +
    'var c=document.getElementById("chat");' +
    'var d=document.createElement("div");' +
    'd.className="msg "+r;' +
    'var h=t.replace(/BLOCKER/g,"<span class=bl>BLOCKER</span>").replace(/WARNING/g,"<span class=wa>WARNING</span>").replace(/SUGGESTION/g,"<span class=su>SUGGESTION</span>");' +
    'd.innerHTML=h;' +
    'if(r==="ai"){var b=document.createElement("button");b.className="ibtn";b.textContent="Insert into editor";b.onclick=function(){vscode.postMessage({type:"insert",text:t});};d.appendChild(b);}' +
    'c.appendChild(d);c.scrollTop=c.scrollHeight;' +
    '}' +
    'function setB(v){busy=v;document.getElementById("spin").className=v?"spin on":"spin";document.getElementById("sbtn").disabled=v;if(v)setSt("Generating...","");}' +
    'function setSt(t,c){var e=document.getElementById("st");e.textContent=t;e.className="status "+c;}' +
    'function openSettings(){vscode.postMessage({type:"openSettings"});}' +
    'window.addEventListener("message",function(e){' +
    'var m=e.data;' +
    'if(m.type==="config"){document.getElementById("badge").textContent=m.provider||"anthropic";cMd=m.claudeMd||"";setSt(cMd.length>0?"CLAUDE.md loaded":"CLAUDE.md not found",cMd.length>0?"ok":"warn");}' +
    'if(m.type==="response"){setB(false);addMsg(m.text,"ai");setSt("Ready","");}' +
    'if(m.type==="newPrompt"){cMd=m.claudeMd||cMd;document.getElementById("inp").value=m.prompt;send();}' +
    '});' +
    'vscode.postMessage({type:"getConfig"});' +
    '<\/script></body></html>';
}

function deactivate() {}
module.exports = { activate, deactivate };
