(() => {
  const STORAGE_KEY = "nuotour-guide-h5-demo-v2";

  const PRICE_RULES = {
    cityHours: 10,
    cityKm: 100,
    longHours: 10,
    longKm: 350,
    freeWaitMin: 30,
    overtimePerHour: 50,
    overKm: 2,
    nightPerHour: 30,
    nightStart: "22:00",
    nightEnd: "07:00",
    baseDayRates: {
      商务车: 1800,
      七座商务: 2200,
      九座商务: 2600,
    },
  };

  // 付费对象为司导：展示司导收款银行卡（入驻时填写），不展示具体公司主体名

  const seed = () => ({
    mode: "driver",
    toast: null,
    driver: {
      loggedIn: false,
      phone: "",
      otpSent: false,
      name: "",
      city: "雅典",
      faceCaptured: false,
      docs: { id: false, license: false, permit: false },
      bank: { holder: "", cardNo: "", bankName: "" },
      kycStatus: "none", // none | pending | approved | rejected
      rejectReason: "",
      tab: "orders",
      view: "home", // home | onboard | orderDetail | quote | uploadSlip
      activeOrderId: null,
    },
    admin: {
      tab: "dashboard", // dashboard | guides | orders | create | settlements | rules
      filterGuide: "pending",
      filterOrder: "all",
      createForm: blankCreateForm(),
    },
    guides: [
      {
        id: "g1",
        name: "陈司导",
        phone: "13800001234",
        city: "雅典",
        face: true,
        docs: { id: true, license: true, permit: true },
        bank: { holder: "陈司导", cardNo: "6222 **** **** 1234", bankName: "中国银行（海外）" },
        kycStatus: "approved",
        rejectReason: "",
        vehicle: "七座商务",
      },
      {
        id: "g2",
        name: "林司导",
        phone: "13900005678",
        city: "罗马",
        face: true,
        docs: { id: true, license: true, permit: false },
        bank: { holder: "林司导", cardNo: "6228 **** **** 5678", bankName: "工商银行" },
        kycStatus: "pending",
        rejectReason: "",
        vehicle: "商务车",
      },
      {
        id: "g3",
        name: "赵司导",
        phone: "13700009876",
        city: "巴黎",
        face: true,
        docs: { id: true, license: true, permit: true },
        bank: { holder: "赵司导", cardNo: "", bankName: "" },
        kycStatus: "rejected",
        rejectReason: "运营资格证件模糊，请重拍后提交",
        vehicle: "九座商务",
      },
    ],
    orders: [
      {
        id: "o1",
        title: "雅典用车",
        merchant: "成都捷游",
        orderDate: "2026-12-22",
        vehicle: "七座商务",
        serviceType: "包车",
        tripType: "city", // city | long | pickup | dropoff
        days: 1,
        schedule: [{ date: "2026-12-23", serviceType: "包车", itinerary: "市区包车游览" }],
        remark: "包车10小时/天",
        amount: 2200,
        guideId: "g1",
        status: "assigned", // draft | assigned | accepted | completed
        settleStatus: "pending", // pending | paid_waiting | settled
        slipUploaded: false,
        quoteConfirmed: true,
      },
      {
        id: "o2",
        title: "罗马接机",
        merchant: "成都捷游",
        orderDate: "2026-12-20",
        vehicle: "商务车",
        serviceType: "接机",
        tripType: "pickup",
        days: 1,
        schedule: [{ date: "2026-12-21", serviceType: "接机", itinerary: "FCO 机场 → 市区酒店" }],
        remark: "按实际航班落地起算候时",
        amount: 680,
        guideId: "g1",
        status: "completed",
        settleStatus: "paid_waiting",
        slipUploaded: true,
        quoteConfirmed: true,
      },
    ],
  });

  function blankCreateForm() {
    return {
      title: "雅典用车",
      merchant: "成都捷游",
      vehicle: "七座商务",
      serviceType: "包车",
      tripType: "city",
      days: 1,
      date: "2026-12-25",
      itinerary: "市区包车，含司导讲解",
      remark: "包车10小时/天",
      guideId: "g1",
      amountOverride: "",
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return seed();
      const parsed = JSON.parse(raw);
      const base = seed();
      return {
        ...base,
        ...parsed,
        driver: { ...base.driver, ...(parsed.driver || {}) },
        admin: { ...base.admin, ...(parsed.admin || {}), createForm: { ...blankCreateForm(), ...(parsed.admin?.createForm || {}) } },
        guides: parsed.guides || base.guides,
        orders: parsed.orders || base.orders,
        toast: null,
      };
    } catch {
      return seed();
    }
  }

  function save(state) {
    const { mode, driver, admin, guides, orders } = state;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        mode,
        driver: { ...driver, view: driver.view === "home" ? "home" : driver.view },
        admin: { ...admin, createForm: admin.createForm },
        guides,
        orders,
      })
    );
  }

  let state = load();
  let toastTimer = null;

  const elDevice = document.getElementById("stageDevice");
  const modeSwitch = document.getElementById("modeSwitch");
  const resetBtn = document.getElementById("resetBtn");

  modeSwitch.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mode]");
    if (!btn) return;
    state.mode = btn.dataset.mode;
    modeSwitch.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === state.mode));
    render();
  });

  resetBtn.addEventListener("click", () => {
    if (!confirm("确定重置全部演示数据？")) return;
    localStorage.removeItem(STORAGE_KEY);
    state = seed();
    modeSwitch.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === "driver"));
    toast("已重置演示数据");
    render();
  });

  function toast(msg) {
    state.toast = String(msg || "");
    render();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      state.toast = null;
      render();
    }, 2200);
  }

  function val(id) {
    return (document.getElementById(id)?.value || "").trim();
  }

  function doDriverLogin(phone, otp) {
    phone = String(phone || "").trim();
    otp = String(otp || "").trim();
    if (!phone) {
      toast("请填写手机号");
      return false;
    }
    // 演示环境：未填验证码时自动视为通过
    if (!otp) {
      const otpInput = document.getElementById("loginOtp");
      if (otpInput) otpInput.value = "123456";
      otp = "123456";
    }
    state.driver.phone = phone;
    state.driver.otpSent = true;
    state.driver.loggedIn = true;
    const exist = state.guides.find((g) => g.phone === phone);
    if (exist) {
      state.driver.name = exist.name;
      state.driver.city = exist.city;
      state.driver.faceCaptured = !!exist.face;
      state.driver.docs = { ...(exist.docs || {}) };
      state.driver.bank = { ...(exist.bank || { holder: "", cardNo: "", bankName: "" }) };
      state.driver.kycStatus = exist.kycStatus;
      state.driver.rejectReason = exist.rejectReason || "";
      state.driver.view = exist.kycStatus === "approved" ? "home" : "onboard";
    } else {
      state.driver.kycStatus = "none";
      state.driver.bank = state.driver.bank || { holder: "", cardNo: "", bankName: "" };
      state.driver.view = "onboard";
    }
    state.driver.tab = "orders";
    toast(exist ? `欢迎回来，${exist.name}` : "登录成功，请完成入驻认证");
    return true;
  }

  function calcQuote(form) {
    const days = Math.max(1, Number(form.days) || 1);
    if (form.amountOverride !== "" && form.amountOverride != null && !Number.isNaN(Number(form.amountOverride))) {
      return Number(form.amountOverride);
    }
    if (form.tripType === "pickup" || form.tripType === "dropoff") {
      return form.vehicle === "九座商务" ? 880 : form.vehicle === "七座商务" ? 780 : 680;
    }
    const base = PRICE_RULES.baseDayRates[form.vehicle] || 1800;
    const longFactor = form.tripType === "long" ? 1.35 : 1;
    return Math.round(base * days * longFactor);
  }

  function badge(status) {
    const map = {
      none: ["未提交", "badge-muted"],
      pending: ["待审核", "badge-wait"],
      approved: ["已通过", "badge-ok"],
      rejected: ["已驳回", "badge-reject"],
      draft: ["草稿", "badge-muted"],
      assigned: ["待接单", "badge-wait"],
      accepted: ["已接单", "badge-info"],
      completed: ["已完成", "badge-ok"],
      settle_pending: ["待结款", "badge-wait"],
      settle_paid_waiting: ["已打款待确认", "badge-info"],
      settle_settled: ["已结清", "badge-ok"],
    };
    const [text, cls] = map[status] || [status, "badge-muted"];
    return `<span class="badge ${cls}">${text}</span>`;
  }

  function guideById(id) {
    return state.guides.find((g) => g.id === id);
  }

  function currentDriverGuide() {
    if (!state.driver.loggedIn) return null;
    return (
      state.guides.find((g) => g.phone === state.driver.phone) || {
        id: "self",
        name: state.driver.name || "新司导",
        phone: state.driver.phone,
        city: state.driver.city,
        face: state.driver.faceCaptured,
        docs: state.driver.docs,
        bank: state.driver.bank || { holder: "", cardNo: "", bankName: "" },
        kycStatus: state.driver.kycStatus,
        rejectReason: state.driver.rejectReason,
        vehicle: "商务车",
      }
    );
  }

  function guidePayeeBox(guide) {
    const b = guide?.bank || {};
    if (!b.cardNo && !b.holder) {
      return `<div class="bank-box"><div class="t">付给司导</div>该司导尚未完善收款银行卡，请先在入驻认证中填写。</div>`;
    }
    return `<div class="bank-box">
      <div class="t">付给司导 · 收款银行卡</div>
      户名：${escapeHtml(b.holder || guide?.name || "—")}<br/>
      卡号：${escapeHtml(b.cardNo || "—")}<br/>
      开户行：${escapeHtml(b.bankName || "—")}
    </div>`;
  }

  function syncSelfGuide() {
    const phone = state.driver.phone;
    if (!phone) return;
    let g = state.guides.find((x) => x.phone === phone);
    if (!g) {
      g = {
        id: "g-self",
        name: state.driver.name || "新司导",
        phone,
        city: state.driver.city || "海外",
        face: state.driver.faceCaptured,
        docs: { ...state.driver.docs },
        bank: { ...(state.driver.bank || {}) },
        kycStatus: state.driver.kycStatus,
        rejectReason: state.driver.rejectReason,
        vehicle: "商务车",
      };
      state.guides.unshift(g);
    } else {
      g.name = state.driver.name || g.name;
      g.city = state.driver.city || g.city;
      g.face = state.driver.faceCaptured;
      g.docs = { ...state.driver.docs };
      g.bank = { ...(state.driver.bank || {}) };
      g.kycStatus = state.driver.kycStatus;
      g.rejectReason = state.driver.rejectReason;
    }
  }

  function renderConfirmDoc(order, compact = false) {
    const guide = guideById(order.guideId);
    const rules = `
      <div class="rule-box">
        <strong>注意事项（包车通用）：</strong><br/>
        1. 市区服务包含 ${PRICE_RULES.cityHours} 小时 / ${PRICE_RULES.cityKm} 公里；长途包含 ${PRICE_RULES.longHours} 小时 / ${PRICE_RULES.longKm} 公里。<br/>
        2. 免费候时 ${PRICE_RULES.freeWaitMin} 分钟；超时费每 60 分钟 ${PRICE_RULES.overtimePerHour} 元（不足 60 分钟按 1 小时计）。<br/>
        3. 超公里费每公里 ${PRICE_RULES.overKm} 元；夜间服务费（${PRICE_RULES.nightStart}–${PRICE_RULES.nightEnd}）每 60 分钟 ${PRICE_RULES.nightPerHour} 元。<br/>
        4. 费用含司机服务、油费、过路费、停车费等；不含司机餐宿（多日）及小费。
      </div>`;

    const rows = (order.schedule || [])
      .map(
        (s) => `<tr>
        <td>${s.date}</td>
        <td>${s.serviceType}</td>
        <td>${s.itinerary || "—"}</td>
      </tr>`
      )
      .join("");

    const policies = compact
      ? ""
      : `
      <div class="policy-block">
        <h4>接机服务说明</h4>
        候时以航班实际落地为准；免费候时 60 分钟，超时每 60 分钟 ${PRICE_RULES.overtimePerHour} 元。
      </div>
      <div class="policy-block">
        <h4>送机服务说明</h4>
        候时以约定见面时间为准；免费候时 30 分钟，超时每 60 分钟 ${PRICE_RULES.overtimePerHour} 元。
      </div>
      <div class="policy-block">
        <h4>退改规则</h4>
        接送机：提前 24 小时以上免费取消，不足 24 小时收取 100%。<br/>
        包车（&lt;3 天）：提前 72 小时以上免费取消，不足收取 100%。<br/>
        包车（≥3 天）：提前 7 天以上免费取消，不足收取 100%。
      </div>
      <div class="policy-block">
        <h4>服务流程</h4>
        <div class="flow-steps">
          <div><b>1</b><span>确认报价</span></div>
          <div><b>2</b><span>商户付款</span></div>
          <div><b>3</b><span>服务反馈与开票</span></div>
          <div><b>4</b><span>接送机前 1 天 / 包车前 3 天建立司导·商户·客人群</span></div>
        </div>
      </div>`;

    return `
      <div class="confirm-doc">
        <div class="doc-head">
          <div class="doc-brand">nuo tour<small>诺途诺必应</small></div>
          <div class="doc-title">用车确认单</div>
        </div>
        <div class="doc-body">
          ${rules}
          <div class="meta-grid">
            <div><label>行程名称</label>${order.title}</div>
            <div><label>商户</label>${order.merchant}</div>
            <div><label>下单时间</label>${order.orderDate}</div>
            <div><label>车型</label>${order.vehicle || "—"}</div>
            <div class="full"><label>指定司导</label>${guide ? `${guide.name}（${guide.phone}）` : "待指定"}</div>
            <div class="full"><label>备注</label>${order.remark || "—"}</div>
          </div>
          <table class="schedule">
            <thead><tr><th>日期</th><th>服务类型</th><th>行程</th></tr></thead>
            <tbody>${rows || `<tr><td colspan="3" class="empty">暂无行程</td></tr>`}</tbody>
          </table>
          <div class="total-line">
            <span>付给司导（综合报价）</span>
            <span class="amount">¥${order.amount.toLocaleString("zh-CN")}</span>
          </div>
          ${guidePayeeBox(guide)}
          ${policies}
        </div>
      </div>`;
  }

  function render() {
    save(state);
    if (state.mode === "admin") {
      elDevice.innerHTML = renderAdmin();
      bindAdmin();
    } else {
      elDevice.innerHTML = renderDriver();
    }
  }

  // 司导端点击统一委托（不随 innerHTML 重绘丢失）
  elDevice.addEventListener("click", (e) => {
    if (state.mode !== "driver") return;
    try {
      handleDriverClick(e);
    } catch (err) {
      console.error(err);
      toast("操作异常，请重置演示数据后再试");
    }
  });

  /* ===================== Driver ===================== */
  function renderDriver() {
    const d = state.driver;
    let body = "";
    if (!d.loggedIn) body = renderLogin();
    else if (d.view === "onboard") body = renderOnboard();
    else if (d.view === "orderDetail") body = renderOrderDetail();
    else if (d.view === "quote") body = renderQuoteView();
    else if (d.view === "uploadSlip") body = renderUploadSlip();
    else body = renderDriverHome();

    return `
      <div class="phone">
        <div class="phone-notch"></div>
        <div class="phone-screen">
          ${body}
          ${state.toast && state.mode === "driver" ? `<div class="toast">${state.toast}</div>` : ""}
        </div>
      </div>`;
  }

  function renderLogin() {
    return `
      <div class="app-header"><h1>司导端登录</h1><p>海外华语司导招募 · 仅中文</p></div>
      <div class="screen-body">
        <div class="login-hero">
          <div class="mark">N</div>
          <h3 style="margin:0 0 6px">诺途司导</h3>
          <p class="sub">手机号验证后进入，完成证件认证即可接单</p>
        </div>
        <div class="card">
          <div class="field">
            <label>手机号（当地号码）</label>
            <input id="loginPhone" type="tel" placeholder="例如 13800001234" value="${escapeAttr(state.driver.phone)}" />
          </div>
          <div class="field">
            <label>验证码</label>
            <div class="otp-row">
              <input id="loginOtp" type="text" maxlength="6" placeholder="演示任意 6 位" />
              <button type="button" class="btn btn-secondary btn-sm" id="sendOtp" data-action="send-otp">${state.driver.otpSent ? "已发送" : "获取验证码"}</button>
            </div>
          </div>
          <button type="button" class="btn btn-primary btn-block" id="doLogin" data-action="login">登录 / 注册</button>
          <button type="button" class="btn btn-secondary btn-block" id="quickLogin" data-action="quick-login" style="margin-top:8px">一键体验（已认证司导）</button>
          <p class="sub" style="margin-top:10px">演示提示：填写手机号后点登录即可（验证码可空）。或点「一键体验」。</p>
        </div>
      </div>`;
  }

  function renderOnboard() {
    const d = state.driver;
    if (!d.bank) d.bank = { holder: "", cardNo: "", bankName: "" };
    const docsOk = d.faceCaptured && d.docs.id && d.docs.license && d.docs.permit;
    return `
      <div class="app-header">
        <h1>入驻认证</h1>
        <p>头像 + 证件 + 收款银行卡，后台人工审核</p>
      </div>
      <div class="screen-body">
        <div class="steps">
          <span class="on"></span>
          <span class="${d.faceCaptured ? "on" : ""}"></span>
          <span class="${docsOk ? "on" : ""}"></span>
        </div>
        <div class="card" style="text-align:center">
          <div class="face-preview ${d.faceCaptured ? "captured" : ""}">${d.faceCaptured ? "✓" : "🙂"}</div>
          <h3>头像 / 人脸采集</h3>
          <p class="sub">演示环境点击即可完成采集（正式版对接摄像头）</p>
          <button class="btn ${d.faceCaptured ? "btn-secondary" : "btn-primary"} btn-sm" id="captureFace">${d.faceCaptured ? "已采集，重拍" : "开始采集"}</button>
        </div>
        <div class="card">
          <h3>基本资料</h3>
          <div class="field"><label>姓名</label><input id="obName" value="${escapeAttr(d.name)}" placeholder="真实姓名" /></div>
          <div class="field"><label>常驻城市</label><input id="obCity" value="${escapeAttr(d.city)}" placeholder="如 雅典 / 罗马" /></div>
        </div>
        <div class="card">
          <h3>证件上传</h3>
          <p class="sub" style="margin-bottom:10px">需上传：身份证、驾照、运营资格</p>
          <div class="upload-grid">
            ${uploadTile("id", "身份证", d.docs.id)}
            ${uploadTile("license", "驾照", d.docs.license)}
            ${uploadTile("permit", "运营资格", d.docs.permit)}
          </div>
        </div>
        <div class="card">
          <h3>收款银行卡（付给司导）</h3>
          <p class="sub" style="margin-bottom:10px">结款将打入此卡，认证时一并提交审核</p>
          <div class="field"><label>持卡人姓名</label><input id="obBankHolder" value="${escapeAttr(d.bank.holder)}" placeholder="与证件姓名一致" /></div>
          <div class="field"><label>银行卡号</label><input id="obBankNo" value="${escapeAttr(d.bank.cardNo)}" placeholder="收款卡号" /></div>
          <div class="field"><label>开户行</label><input id="obBankName" value="${escapeAttr(d.bank.bankName)}" placeholder="如 中国银行××分行" /></div>
        </div>
        ${
          d.kycStatus === "rejected"
            ? `<div class="card" style="border-color:#f0c2bc;background:#fff8f7"><h3>审核驳回</h3><p class="sub">${escapeHtml(d.rejectReason || "请补充材料后重新提交")}</p></div>`
            : ""
        }
        <button class="btn btn-primary btn-block" id="submitKyc" ${docsOk ? "" : "disabled"}>提交后台审核</button>
        <p class="sub" style="margin-top:8px;text-align:center">${docsOk ? "请确认姓名与银行卡已填写完整" : "请先完成人脸采集与三类证件上传"}</p>
        <button class="btn btn-ghost btn-block" id="backHome" style="margin-top:8px">返回首页</button>
      </div>`;
  }

  function uploadTile(key, label, done) {
    return `<div class="upload-tile ${done ? "done" : ""}" data-doc="${key}">
      <div class="big">${done ? "✓" : "+"}</div>
      <div>${label}</div>
      <div>${done ? "已上传" : "点击上传"}</div>
    </div>`;
  }

  function renderDriverHome() {
    const me = currentDriverGuide();
    const kyc = me?.kycStatus || state.driver.kycStatus || "none";
    if (state.driver.tab === "me") return renderMe(me, kyc);
    if (state.driver.tab === "settle") return renderSettleList(me);

    const myOrders = state.orders.filter((o) => o.guideId === me?.id || (me?.phone && guideById(o.guideId)?.phone === me.phone));
    const list = myOrders.length
      ? myOrders
          .map(
            (o) => `
        <div class="card order-card" data-order="${o.id}" style="cursor:pointer">
          <div class="row-between">
            <h3 style="margin:0">${escapeHtml(o.title)}</h3>
            ${badge(o.status)}
          </div>
          <p class="sub">${o.orderDate} · ${o.serviceType} · ${o.vehicle}</p>
          <div class="row-between" style="margin-top:8px">
            <span class="amount" style="font-size:18px">¥${o.amount.toLocaleString("zh-CN")}</span>
            <span class="sub">查看详情 →</span>
          </div>
        </div>`
          )
          .join("")
      : `<div class="empty">暂无派单<br/>请等待后台指定派单</div>`;

    return `
      <div class="app-header">
        <h1>我的订单</h1>
        <p>${me?.name || "司导"} · ${kycLabel(kyc)}</p>
      </div>
      <div class="screen-body">
        ${
          kyc !== "approved"
            ? `<div class="card" style="background:var(--sand-soft);border-color:#edd7b0">
                <h3>尚未完成接单资格</h3>
                <p class="sub">需完成证件认证并通过后台人工审核后才能接单。</p>
                <button class="btn btn-warn btn-sm" id="goOnboard" style="margin-top:8px">${kyc === "pending" ? "查看认证进度" : "去认证"}</button>
              </div>`
            : `<div class="card" style="background:var(--ok-soft);border-color:#b7dfc8">
                <div class="row-between"><h3 style="margin:0">认证已通过</h3>${badge("approved")}</div>
                <p class="sub">可接收后台指定派单（非抢单）。本产品不做定位。</p>
              </div>`
        }
        ${list}
      </div>
      ${tabbar("orders")}`;
  }

  function kycLabel(kyc) {
    return { none: "未认证", pending: "审核中", approved: "已认证", rejected: "已驳回" }[kyc] || kyc;
  }

  function renderMe(me, kyc) {
    return `
      <div class="app-header"><h1>我的</h1><p>招募型司导档案</p></div>
      <div class="screen-body">
        <div class="card" style="text-align:center">
          <div class="face-preview ${(me?.face || state.driver.faceCaptured) ? "captured" : ""}">${(me?.face || state.driver.faceCaptured) ? "✓" : "🙂"}</div>
          <h3>${escapeHtml(me?.name || state.driver.name || "未填写姓名")}</h3>
          <p class="sub">${escapeHtml(me?.phone || state.driver.phone)} · ${escapeHtml(me?.city || state.driver.city || "")}</p>
          <div style="margin-top:8px">${badge(kyc)}</div>
        </div>
        <div class="card">
          <div class="kv">
            <div><span>身份证</span><span>${me?.docs?.id || state.driver.docs.id ? "已上传" : "未上传"}</span></div>
            <div><span>驾照</span><span>${me?.docs?.license || state.driver.docs.license ? "已上传" : "未上传"}</span></div>
            <div><span>运营资格</span><span>${me?.docs?.permit || state.driver.docs.permit ? "已上传" : "未上传"}</span></div>
            <div><span>收款银行卡</span><span>${me?.bank?.cardNo || state.driver.bank?.cardNo ? "已填写" : "未填写"}</span></div>
          </div>
          ${guidePayeeBox(me || { name: state.driver.name, bank: state.driver.bank })}
          <button class="btn btn-secondary btn-block" id="goOnboard" style="margin-top:12px">完善 / 重新提交认证</button>
        </div>
        <button class="btn btn-ghost btn-block" id="logout">退出登录</button>
      </div>
      ${tabbar("me")}`;
  }

  function renderSettleList(me) {
    const myOrders = state.orders.filter((o) => o.guideId === me?.id && o.status === "completed");
    const list = myOrders.length
      ? myOrders
          .map(
            (o) => `
        <div class="card">
          <div class="row-between">
            <h3 style="margin:0">${escapeHtml(o.title)}</h3>
            ${badge("settle_" + o.settleStatus)}
          </div>
          <p class="sub">金额 ¥${o.amount.toLocaleString("zh-CN")} · ${o.slipUploaded ? "已传水单" : "未传水单"}</p>
          <div class="actions" style="margin-top:10px">
            <button class="btn btn-secondary btn-sm" data-open-order="${o.id}">订单详情</button>
            ${o.settleStatus !== "settled" ? `<button class="btn btn-primary btn-sm" data-upload-slip="${o.id}">上传水单</button>` : ""}
          </div>
        </div>`
          )
          .join("")
      : `<div class="empty">暂无已完成订单的结算</div>`;

    return `
      <div class="app-header"><h1>结算 / 水单</h1><p>平台付给司导 · 到账后上传水单</p></div>
      <div class="screen-body">${list}</div>
      ${tabbar("settle")}`;
  }

  function tabbar(active) {
    return `
      <div class="tabbar">
        <button data-tab="orders" class="${active === "orders" ? "active" : ""}"><span class="ico">📋</span>订单</button>
        <button data-tab="settle" class="${active === "settle" ? "active" : ""}"><span class="ico">💳</span>结算</button>
        <button data-tab="me" class="${active === "me" ? "active" : ""}"><span class="ico">👤</span>我的</button>
      </div>`;
  }

  function renderOrderDetail() {
    const order = state.orders.find((o) => o.id === state.driver.activeOrderId);
    if (!order) return renderDriverHome();
    const me = currentDriverGuide();
    const canAct = me?.kycStatus === "approved";

    let actions = `<button class="btn btn-ghost btn-block" id="viewQuote">查看用车确认单</button>`;
    if (canAct && order.status === "assigned") {
      actions += `<button class="btn btn-primary btn-block" id="acceptOrder" style="margin-top:8px">确认接单</button>`;
    } else if (canAct && order.status === "accepted") {
      actions += `<button class="btn btn-primary btn-block" id="completeOrder" style="margin-top:8px">行程完成 · 确认订单</button>`;
    } else if (order.status === "completed") {
      actions += `
        <div class="card" style="margin-top:8px">
          <div class="row-between"><span>结款状态</span>${badge("settle_" + order.settleStatus)}</div>
          <p class="sub" style="margin-top:8px">金额 ¥${order.amount.toLocaleString("zh-CN")}</p>
          ${order.settleStatus !== "settled" ? `<button class="btn btn-warn btn-block" id="goSlip" style="margin-top:10px">上传水单</button>` : ""}
        </div>`;
    }

    return `
      <div class="app-header">
        <h1>订单详情</h1>
        <p>${order.merchant} · ${badge(order.status)}</p>
      </div>
      <div class="screen-body">
        <div class="card">
          <div class="row-between"><h3 style="margin:0">${escapeHtml(order.title)}</h3>${badge(order.status)}</div>
          <div class="kv" style="margin-top:10px">
            <div><span>服务</span><span>${order.serviceType}</span></div>
            <div><span>车型</span><span>${order.vehicle}</span></div>
            <div><span>下单</span><span>${order.orderDate}</span></div>
            <div><span>金额</span><span class="amount" style="font-size:16px">¥${order.amount.toLocaleString("zh-CN")}</span></div>
          </div>
        </div>
        ${actions}
        <button class="btn btn-ghost btn-block" id="backHome" style="margin-top:8px">返回</button>
      </div>`;
  }

  function renderQuoteView() {
    const order = state.orders.find((o) => o.id === state.driver.activeOrderId);
    if (!order) return renderDriverHome();
    return `
      <div class="app-header"><h1>用车确认单</h1><p>自动生成报价单</p></div>
      <div class="screen-body">
        ${renderConfirmDoc(order, false)}
        <button class="btn btn-ghost btn-block" id="backDetail" style="margin-top:12px">返回订单</button>
      </div>`;
  }

  function renderUploadSlip() {
    const order = state.orders.find((o) => o.id === state.driver.activeOrderId);
    if (!order) return renderDriverHome();
    return `
      <div class="app-header"><h1>上传水单</h1><p>确认收到付给司导的款项</p></div>
      <div class="screen-body">
        <div class="card">
          <h3>${escapeHtml(order.title)}</h3>
          <p class="sub">本单应付给司导金额</p>
          <div class="amount">¥${order.amount.toLocaleString("zh-CN")}</div>
          <div style="margin-top:8px">${badge("settle_" + order.settleStatus)}</div>
        </div>
        ${guidePayeeBox(guideById(order.guideId))}
        <div class="card" style="margin-top:12px">
          <div class="upload-tile ${order.slipUploaded ? "done" : ""}" id="slipTile" style="min-height:120px">
            <div class="big">${order.slipUploaded ? "✓" : "📷"}</div>
            <div>${order.slipUploaded ? "水单已上传" : "点击上传转账水单"}</div>
          </div>
          <button class="btn btn-primary btn-block" id="submitSlip" style="margin-top:12px" ${order.slipUploaded ? "" : "disabled"}>提交水单</button>
        </div>
        <button class="btn btn-ghost btn-block" id="backDetail" style="margin-top:8px">返回</button>
      </div>`;
  }

  function handleDriverClick(e) {
    const t = e.target.closest("[data-action], [data-tab], [data-doc], [data-order], [data-open-order], [data-upload-slip], button, .upload-tile");
    if (!t || !elDevice.contains(t)) return;

    if (t.id === "sendOtp" || t.dataset.action === "send-otp") {
      const phone = val("loginPhone");
      if (!phone) return toast("请先填写手机号");
      state.driver.phone = phone;
      state.driver.otpSent = true;
      toast("验证码已发送：123456");
      return;
    }

    if (t.id === "doLogin" || t.dataset.action === "login") {
      doDriverLogin(val("loginPhone"), val("loginOtp"));
      return;
    }

    if (t.id === "quickLogin" || t.dataset.action === "quick-login") {
      doDriverLogin("13800001234", "123456");
      return;
    }

    if (t.dataset.tab) {
      state.driver.tab = t.dataset.tab;
      state.driver.view = "home";
      render();
      return;
    }

    if (t.id === "goOnboard") {
      state.driver.view = "onboard";
      render();
      return;
    }
    if (t.id === "backHome") {
      state.driver.view = "home";
      render();
      return;
    }
    if (t.id === "backDetail") {
      state.driver.view = "orderDetail";
      render();
      return;
    }
    if (t.id === "logout") {
      state.driver.loggedIn = false;
      state.driver.view = "home";
      toast("已退出");
      return;
    }
    if (t.id === "captureFace") {
      state.driver.faceCaptured = true;
      toast("人脸采集完成");
      return;
    }
    if (t.dataset.doc) {
      if (!state.driver.docs) state.driver.docs = { id: false, license: false, permit: false };
      state.driver.docs[t.dataset.doc] = true;
      toast("已上传" + ({ id: "身份证", license: "驾照", permit: "运营资格" }[t.dataset.doc] || ""));
      return;
    }
    if (t.id === "submitKyc") {
      state.driver.name = val("obName");
      state.driver.city = val("obCity");
      state.driver.bank = {
        holder: val("obBankHolder") || state.driver.name,
        cardNo: val("obBankNo"),
        bankName: val("obBankName"),
      };
      if (!state.driver.name) return toast("请填写姓名");
      if (!state.driver.bank.cardNo || !state.driver.bank.bankName) return toast("请填写收款银行卡");
      state.driver.kycStatus = "pending";
      state.driver.rejectReason = "";
      syncSelfGuide();
      state.driver.view = "home";
      toast("已提交，等待后台人工审核");
      return;
    }
    if (t.dataset.order) {
      state.driver.activeOrderId = t.dataset.order;
      state.driver.view = "orderDetail";
      render();
      return;
    }
    if (t.dataset.openOrder) {
      state.driver.activeOrderId = t.dataset.openOrder;
      state.driver.view = "orderDetail";
      render();
      return;
    }
    if (t.dataset.uploadSlip) {
      state.driver.activeOrderId = t.dataset.uploadSlip;
      state.driver.view = "uploadSlip";
      render();
      return;
    }
    if (t.id === "viewQuote") {
      state.driver.view = "quote";
      render();
      return;
    }
    if (t.id === "acceptOrder") {
      const order = state.orders.find((o) => o.id === state.driver.activeOrderId);
      if (!order) return;
      order.status = "accepted";
      toast("已确认接单");
      return;
    }
    if (t.id === "completeOrder") {
      const order = state.orders.find((o) => o.id === state.driver.activeOrderId);
      if (!order) return;
      order.status = "completed";
      order.settleStatus = "pending";
      toast("行程已确认完成");
      return;
    }
    if (t.id === "goSlip") {
      state.driver.view = "uploadSlip";
      render();
      return;
    }
    if (t.id === "slipTile") {
      const order = state.orders.find((o) => o.id === state.driver.activeOrderId);
      if (!order) return;
      order.slipUploaded = true;
      toast("水单照片已选择");
      return;
    }
    if (t.id === "submitSlip") {
      const order = state.orders.find((o) => o.id === state.driver.activeOrderId);
      if (!order?.slipUploaded) return toast("请先上传水单");
      order.settleStatus = "paid_waiting";
      toast("水单已提交，等待后台核对");
      state.driver.view = "orderDetail";
    }
  }

  /* ===================== Admin ===================== */
  function renderAdmin() {
    const tabs = [
      ["dashboard", "总览"],
      ["guides", "司导审核"],
      ["orders", "订单派单"],
      ["create", "新建派单"],
      ["settlements", "结款水单"],
      ["rules", "报价规则"],
    ];
    const title = Object.fromEntries(tabs)[state.admin.tab];
    return `
      <div class="admin-shell">
        <aside class="admin-nav">
          <div class="logo">nuo tour</div>
          ${tabs.map(([id, label]) => `<button data-admin-tab="${id}" class="${state.admin.tab === id ? "active" : ""}">${label}</button>`).join("")}
        </aside>
        <section class="admin-main">
          <div class="admin-top">
            <h2>${title}</h2>
            <span class="badge badge-info">管理后台演示</span>
          </div>
          <div class="admin-body">${renderAdminBody()}</div>
        </section>
      </div>
      ${state.toast && state.mode === "admin" ? `<div class="admin-toast">${state.toast}</div>` : ""}`;
  }

  function renderAdminBody() {
    switch (state.admin.tab) {
      case "guides":
        return renderAdminGuides();
      case "orders":
        return renderAdminOrders();
      case "create":
        return renderAdminCreate();
      case "settlements":
        return renderAdminSettlements();
      case "rules":
        return renderAdminRules();
      default:
        return renderAdminDashboard();
    }
  }

  function renderAdminDashboard() {
    const pending = state.guides.filter((g) => g.kycStatus === "pending").length;
    const assigned = state.orders.filter((o) => o.status === "assigned").length;
    const settle = state.orders.filter((o) => o.status === "completed" && o.settleStatus !== "settled").length;
    return `
      <div class="stat-grid">
        <div class="stat"><div class="n">${pending}</div><div class="l">待审核司导</div></div>
        <div class="stat"><div class="n">${assigned}</div><div class="l">待接单订单</div></div>
        <div class="stat"><div class="n">${settle}</div><div class="l">待结清</div></div>
      </div>
      <div class="card">
        <h3>演示路径建议</h3>
        <p class="sub">1）司导端用新号注册并提交证件 → 2）后台「司导审核」通过 → 3）「新建派单」自动出确认单并指定司导 → 4）司导接单/完成 → 5）上传水单 → 后台核对结清。</p>
      </div>
      <div class="card">
        <h3>样本确认单预览</h3>
        ${renderConfirmDoc(state.orders[0], true)}
      </div>`;
  }

  function renderAdminGuides() {
    const filter = state.admin.filterGuide;
    const list = state.guides.filter((g) => filter === "all" || g.kycStatus === filter);
    return `
      <div class="pill-tabs">
        ${["pending", "approved", "rejected", "all"]
          .map((f) => `<button data-guide-filter="${f}" class="${filter === f ? "active" : ""}">${{ pending: "待审核", approved: "已通过", rejected: "已驳回", all: "全部" }[f]}</button>`)
          .join("")}
      </div>
      <table class="table">
        <thead><tr><th>司导</th><th>城市</th><th>证件</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          ${
            list.length
              ? list
                  .map((g) => {
                    const docs = `${g.face ? "人脸 " : ""}${g.docs.id ? "身份证 " : ""}${g.docs.license ? "驾照 " : ""}${g.docs.permit ? "运营资格 " : ""}${g.bank?.cardNo ? "银行卡" : ""}`.trim() || "缺失";
                    return `<tr>
                      <td><b>${escapeHtml(g.name)}</b><br/><span style="color:var(--muted)">${g.phone}</span>${g.bank?.cardNo ? `<br/><span style="color:var(--muted);font-size:11px">收款卡 ${escapeHtml(g.bank.cardNo)}</span>` : ""}</td>
                      <td>${escapeHtml(g.city)}</td>
                      <td>${docs}</td>
                      <td>${badge(g.kycStatus)}${g.rejectReason ? `<div style="color:var(--danger);font-size:11px;margin-top:4px">${escapeHtml(g.rejectReason)}</div>` : ""}</td>
                      <td class="actions">
                        ${g.kycStatus === "pending" || g.kycStatus === "rejected" ? `<button class="btn btn-primary btn-sm" data-approve="${g.id}">通过</button>` : ""}
                        ${g.kycStatus === "pending" ? `<button class="btn btn-danger btn-sm" data-reject="${g.id}">驳回</button>` : ""}
                        ${g.kycStatus === "approved" ? `<button class="btn btn-ghost btn-sm" data-suspend="${g.id}">停用</button>` : ""}
                      </td>
                    </tr>`;
                  })
                  .join("")
              : `<tr><td colspan="5" class="empty">暂无数据</td></tr>`
          }
        </tbody>
      </table>`;
  }

  function renderAdminOrders() {
    const filter = state.admin.filterOrder;
    const list = state.orders.filter((o) => filter === "all" || o.status === filter);
    return `
      <div class="pill-tabs">
        ${["all", "assigned", "accepted", "completed"]
          .map((f) => `<button data-order-filter="${f}" class="${filter === f ? "active" : ""}">${{ all: "全部", assigned: "待接单", accepted: "已接单", completed: "已完成" }[f]}</button>`)
          .join("")}
      </div>
      <table class="table">
        <thead><tr><th>订单</th><th>司导</th><th>金额</th><th>状态</th><th>操作</th></tr></thead>
        <tbody>
          ${list
            .map((o) => {
              const g = guideById(o.guideId);
              return `<tr>
                <td><b>${escapeHtml(o.title)}</b><br/><span style="color:var(--muted)">${o.merchant} · ${o.orderDate} · ${o.serviceType}</span></td>
                <td>${g ? escapeHtml(g.name) : "—"}</td>
                <td>¥${o.amount.toLocaleString("zh-CN")}</td>
                <td>${badge(o.status)}</td>
                <td class="actions"><button class="btn btn-secondary btn-sm" data-preview-order="${o.id}">确认单</button></td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
      <div id="orderPreview"></div>`;
  }

  function renderAdminCreate() {
    const f = state.admin.createForm;
    const approved = state.guides.filter((g) => g.kycStatus === "approved");
    const previewAmount = calcQuote(f);
    const previewOrder = {
      id: "preview",
      title: f.title,
      merchant: f.merchant,
      orderDate: today(),
      vehicle: f.vehicle,
      serviceType: f.serviceType,
      tripType: f.tripType,
      schedule: [{ date: f.date, serviceType: f.serviceType, itinerary: f.itinerary }],
      remark: f.remark,
      amount: previewAmount,
      guideId: f.guideId,
    };
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        <div class="card" style="margin:0">
          <h3>录入订单并指定派单</h3>
          <div class="field"><label>行程名称</label><input id="cfTitle" value="${escapeAttr(f.title)}" /></div>
          <div class="field"><label>商户</label><input id="cfMerchant" value="${escapeAttr(f.merchant)}" /></div>
          <div class="field"><label>车型</label>
            <select id="cfVehicle">
              ${Object.keys(PRICE_RULES.baseDayRates).map((v) => `<option ${f.vehicle === v ? "selected" : ""}>${v}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label>服务类型</label>
            <select id="cfService">
              ${["包车", "接机", "送机"].map((v) => `<option ${f.serviceType === v ? "selected" : ""}>${v}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label>计价类型</label>
            <select id="cfTripType">
              <option value="city" ${f.tripType === "city" ? "selected" : ""}>市区包车（10h/100km）</option>
              <option value="long" ${f.tripType === "long" ? "selected" : ""}>长途包车（10h/350km）</option>
              <option value="pickup" ${f.tripType === "pickup" ? "selected" : ""}>接机</option>
              <option value="dropoff" ${f.tripType === "dropoff" ? "selected" : ""}>送机</option>
            </select>
          </div>
          <div class="field"><label>天数</label><input id="cfDays" type="number" min="1" value="${f.days}" /></div>
          <div class="field"><label>服务日期</label><input id="cfDate" type="date" value="${f.date}" /></div>
          <div class="field"><label>行程说明</label><textarea id="cfItinerary">${escapeHtml(f.itinerary)}</textarea></div>
          <div class="field"><label>备注</label><input id="cfRemark" value="${escapeAttr(f.remark)}" /></div>
          <div class="field"><label>指定司导（非抢单）</label>
            <select id="cfGuide">
              ${approved.map((g) => `<option value="${g.id}" ${f.guideId === g.id ? "selected" : ""}>${g.name} · ${g.city}</option>`).join("")}
            </select>
          </div>
          <div class="field"><label>金额覆盖（可选，留空则按规则自动算）</label><input id="cfAmount" type="number" placeholder="如 7178" value="${escapeAttr(f.amountOverride)}" /></div>
          <div class="row-between" style="margin:8px 0 12px">
            <span class="sub">自动报价</span>
            <span class="amount" style="font-size:20px">¥${previewAmount.toLocaleString("zh-CN")}</span>
          </div>
          <button class="btn btn-primary btn-block" id="publishOrder">确认上单并派发给司导</button>
        </div>
        <div>
          <p class="sub" style="margin:0 0 8px">右侧实时预览「用车确认单」</p>
          ${renderConfirmDoc(previewOrder, true)}
        </div>
      </div>`;
  }

  function renderAdminSettlements() {
    const list = state.orders.filter((o) => o.status === "completed");
    return `
      <table class="table">
        <p class="sub" style="margin:0 0 12px">结款对象为司导：打款至其入驻时登记的银行卡，司导上传到账水单后后台核对。</p>
        <table class="table">
        <thead><tr><th>订单</th><th>司导收款卡</th><th>付给司导</th><th>水单</th><th>结款状态</th><th>操作</th></tr></thead>
        <tbody>
          ${
            list.length
              ? list
                  .map((o) => {
                    const g = guideById(o.guideId);
                    const card = g?.bank?.cardNo ? `${escapeHtml(g.name)}<br/><span style="color:var(--muted);font-size:11px">${escapeHtml(g.bank.cardNo)} · ${escapeHtml(g.bank.bankName || "")}</span>` : escapeHtml(g?.name || "—");
                    return `<tr>
                      <td>${escapeHtml(o.title)}</td>
                      <td>${card}</td>
                      <td>¥${o.amount.toLocaleString("zh-CN")}</td>
                      <td>${o.slipUploaded ? "已上传" : "未上传"}</td>
                      <td>${badge("settle_" + o.settleStatus)}</td>
                      <td class="actions">
                        ${o.settleStatus !== "settled" ? `<button class="btn btn-primary btn-sm" data-settle="${o.id}">标记已结清</button>` : ""}
                        ${o.settleStatus === "pending" ? `<button class="btn btn-secondary btn-sm" data-mark-paid="${o.id}">标记已打款给司导</button>` : ""}
                      </td>
                    </tr>`;
                  })
                  .join("")
              : `<tr><td colspan="6" class="empty">暂无已完成订单</td></tr>`
          }
        </tbody>
      </table>`;
  }

  function renderAdminRules() {
    return `
      <div class="card">
        <h3>包车通用规则（来自客户确认单）</h3>
        <div class="rule-box" style="margin:0">
          市区：含 ${PRICE_RULES.cityHours} 小时 / ${PRICE_RULES.cityKm} 公里<br/>
          长途：含 ${PRICE_RULES.longHours} 小时 / ${PRICE_RULES.longKm} 公里<br/>
          免费候时：${PRICE_RULES.freeWaitMin} 分钟<br/>
          超时费：每 60 分钟 ${PRICE_RULES.overtimePerHour} 元（不足按 1 小时）<br/>
          超公里：每公里 ${PRICE_RULES.overKm} 元<br/>
          夜间服务费（${PRICE_RULES.nightStart}–${PRICE_RULES.nightEnd}）：每 60 分钟 ${PRICE_RULES.nightPerHour} 元<br/>
          含：司机服务、油费、过路费、停车费等<br/>
          不含：多日司机餐宿、小费
        </div>
      </div>
      <div class="card">
        <h3>演示用基础日租价（可后台配置）</h3>
        <div class="kv">
          ${Object.entries(PRICE_RULES.baseDayRates)
            .map(([k, v]) => `<div><span>${k}</span><span>¥${v}/天</span></div>`)
            .join("")}
        </div>
        <p class="sub" style="margin-top:10px">长途按日租 × 1.35；接送机按车型固定价。录单时可手工覆盖为客户单据金额（如 7178）。</p>
      </div>
      <div class="card">
        <h3>付费对象说明</h3>
        <p class="sub" style="margin:0">确认单中的「付给司导」金额，线下打入司导入驻认证时填写的收款银行卡；不在单据中展示公司主体收款账户。</p>
      </div>`;
  }

  function bindAdmin() {
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.admin.tab = btn.dataset.adminTab;
        render();
      });
    });
    document.querySelectorAll("[data-guide-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.admin.filterGuide = btn.dataset.guideFilter;
        render();
      });
    });
    document.querySelectorAll("[data-order-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.admin.filterOrder = btn.dataset.orderFilter;
        render();
      });
    });

    document.querySelectorAll("[data-approve]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = state.guides.find((x) => x.id === btn.dataset.approve);
        if (!g) return;
        g.kycStatus = "approved";
        g.rejectReason = "";
        if (state.driver.phone === g.phone) state.driver.kycStatus = "approved";
        toast(`已通过 ${g.name}`);
        render();
      });
    });
    document.querySelectorAll("[data-reject]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = state.guides.find((x) => x.id === btn.dataset.reject);
        if (!g) return;
        const reason = prompt("驳回原因", "证件不清晰，请重新上传") || "请补充材料后重新提交";
        g.kycStatus = "rejected";
        g.rejectReason = reason;
        if (state.driver.phone === g.phone) {
          state.driver.kycStatus = "rejected";
          state.driver.rejectReason = reason;
        }
        toast(`已驳回 ${g.name}`);
        render();
      });
    });
    document.querySelectorAll("[data-suspend]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = state.guides.find((x) => x.id === btn.dataset.suspend);
        if (!g) return;
        g.kycStatus = "rejected";
        g.rejectReason = "账号已停用";
        if (state.driver.phone === g.phone) {
          state.driver.kycStatus = "rejected";
          state.driver.rejectReason = "账号已停用";
        }
        toast(`已停用 ${g.name}`);
        render();
      });
    });

    document.querySelectorAll("[data-preview-order]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const order = state.orders.find((o) => o.id === btn.dataset.previewOrder);
        const box = document.getElementById("orderPreview");
        if (box && order) box.innerHTML = `<div style="margin-top:14px">${renderConfirmDoc(order, false)}</div>`;
      });
    });

    document.querySelectorAll("[data-settle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const o = state.orders.find((x) => x.id === btn.dataset.settle);
        if (!o) return;
        o.settleStatus = "settled";
        toast("已标记结清");
        render();
      });
    });
    document.querySelectorAll("[data-mark-paid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const o = state.orders.find((x) => x.id === btn.dataset.markPaid);
        if (!o) return;
        o.settleStatus = "paid_waiting";
        toast("已标记打款，待司导确认水单");
        render();
      });
    });

    const bindForm = () => {
      const read = () => {
        state.admin.createForm = {
          title: val("cfTitle"),
          merchant: val("cfMerchant"),
          vehicle: val("cfVehicle"),
          serviceType: val("cfService"),
          tripType: val("cfTripType"),
          days: Number(val("cfDays") || 1),
          date: val("cfDate"),
          itinerary: val("cfItinerary"),
          remark: val("cfRemark"),
          guideId: val("cfGuide"),
          amountOverride: val("cfAmount"),
        };
      };
      ["cfTitle", "cfMerchant", "cfVehicle", "cfService", "cfTripType", "cfDays", "cfDate", "cfItinerary", "cfRemark", "cfGuide", "cfAmount"].forEach((id) => {
        const node = document.getElementById(id);
        if (!node) return;
        node.addEventListener("change", () => {
          read();
          render();
        });
        if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") {
          node.addEventListener("blur", () => {
            read();
            render();
          });
        }
      });
    };
    bindForm();

    document.getElementById("publishOrder")?.addEventListener("click", () => {
      const f = {
        title: val("cfTitle"),
        merchant: val("cfMerchant"),
        vehicle: val("cfVehicle"),
        serviceType: val("cfService"),
        tripType: val("cfTripType"),
        days: Number(val("cfDays") || 1),
        date: val("cfDate"),
        itinerary: val("cfItinerary"),
        remark: val("cfRemark"),
        guideId: val("cfGuide"),
        amountOverride: val("cfAmount"),
      };
      state.admin.createForm = f;
      if (!f.guideId) return toast("请选择已认证司导");
      const amount = calcQuote(f);
      const order = {
        id: "o" + Date.now(),
        title: f.title || "未命名行程",
        merchant: f.merchant || "商户",
        orderDate: today(),
        vehicle: f.vehicle,
        serviceType: f.serviceType,
        tripType: f.tripType,
        days: f.days,
        schedule: [{ date: f.date, serviceType: f.serviceType, itinerary: f.itinerary }],
        remark: f.remark,
        amount,
        guideId: f.guideId,
        status: "assigned",
        settleStatus: "pending",
        slipUploaded: false,
        quoteConfirmed: true,
      };
      state.orders.unshift(order);
      state.admin.tab = "orders";
      toast("已上单并派发给司导，确认单已生成");
      render();
    });
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  render();
})();
