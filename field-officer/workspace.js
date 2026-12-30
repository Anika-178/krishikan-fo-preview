(function () {
  "use strict";
  const officer = "Demo Field Officer",
    crops = ["Chilli", "Cotton", "Paddy", "Turmeric"],
    villages = ["Dornala", "Markapur", "Giddalur"],
    health = ["Healthy", "Watch", "Needs attention"];
  function day(offset = 0) {
    let d = new Date();
    d.setDate(d.getDate() + offset);
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  }
  const app = angular.module("kkAdmin");
  app.directive("foFamily", () => ({
    template: `<section class="fo-family-summary" aria-label="Family and machinery">
<h3>Family and machinery</h3>
<p class="fo-family-empty" ng-if="!x.family.length">No family members added.</p>
<div class="fo-family-member" ng-repeat="r in x.family"><b>{{r.name}}</b><span>{{r.relation}} · {{r.dob}}</span><small>Nominee · {{r.nominee}}</small></div>
<div class="fo-machinery-grid"><div ng-repeat="jet in ['Flood jet','Flat fan','Hollow cone']"><span>{{jet}}</span><b>{{x[jet]?'Yes':'No'}}</b></div></div>
</section>`,
  }));
  app.directive("foProducts", () => ({
    template: `<p ng-if="!x.suggestions.length">No product suggestions added.</p>
<table ng-if="x.suggestions.length"><caption>Products added</caption><thead><tr><th>Category</th><th>Product / notes</th><th>Qty</th><th>Unknown</th></tr></thead>
<tbody><tr ng-repeat="s in x.suggestions"><td>{{s.category||'Demo'}}</td><td>{{s.product}}<br>{{s.note}}</td><td>{{s.quantity||1}}</td><td>No</td></tr></tbody></table>`,
  }));
  app.directive("foFields", function () {
    return { templateUrl: "fo-fields" };
  });
  app.directive("foValue", function ($filter) {
    return {
      require: "ngModel",
      link(scope, el, attrs, model) {
        const type = scope.a.type;
        if (!["date", "time", "number"].includes(type)) return;
        model.$formatters.push((v) =>
          v == null || v === ""
            ? null
            : type === "number"
              ? Number(v)
              : new Date(type === "date" ? v + "T00:00:00" : "2000-01-01T" + v),
        );
        if (type !== "number")
          model.$parsers.push((v) =>
            v
              ? $filter("date")(v, type === "date" ? "yyyy-MM-dd" : "HH:mm")
              : null,
          );
      },
    };
  });
  app.factory("foStore", function ($q) {
    const key = "krishikan.fo.demo.2";
    function seed() {
      const farmers = [
        "Ramesh Naik",
        "Lakshmi Devi",
        "Meera Rao",
        "Suresh Kumar",
        "Kavya Reddy",
        "Arun Das",
      ].map((name, i) => ({
        id: i + 1,
        name,
        mobile: "000000000" + (i + 1),
        organizer: "Demo organizer " + (1 + (i % 2)),
        village: villages[i % 3],
        district: "Prakasam",
        state: "Andhra Pradesh",
        farm: "Plot " + (101 + i),
        acres: 2 + i / 2,
        group: ["Green Valley FPO", "Prakasam FPO"][i % 2],
        officer,
      }));
      const cycles = farmers.map((f, i) => ({
        id: f.id,
        farmer: f.id,
        name:
          ["Kharif", "Rabi", "Summer"][i % 3] +
          " " +
          day().slice(0, 4) +
          " · " +
          crops[i % 4],
        crop: crops[i % 4],
        variety: ["Teja", "Bunny", "Samba", "Roma"][i % 4],
        season: ["Kharif", "Rabi", "Summer"][i % 3],
        start: day(i === 3 ? -190 : i === 4 ? 8 : -38),
        end: day(i === 3 ? -10 : 150),
        status: i === 3 ? "Inactive" : i === 4 ? "Planned" : "Active",
        officer,
        farm: f.farm,
        acres: f.acres,
        interval: 10,
      }));
      const visits = [1, 2, 3, 6].map((cycle, i) => ({
        id: i + 1,
        cycle,
        date: day(i - 1),
        time: ["10:30", "09:00", "14:00", "11:30"][i],
        type: "Visit based",
        notes: [
          "Inspect leaf colour",
          "Review irrigation",
          "Check plant spacing",
          "Count flowering plants",
        ][i],
        status: i ? "Scheduled" : "Completed",
        observation: i ? "" : "Uniform growth across plot",
      }));
      const reports = [1, 2, 3].map((cycle, i) => ({
        id: cycle,
        cycle,
        date: day(-1 - i),
        health: health[i],
        observation: [
          "Uniform growth across plot",
          "Some lower leaves yellowing",
          "Patchy emergence near inlet",
        ][i],
        officer,
        images: i
          ? []
          : [{ name: "Crop sample", url: "../field-officer/photos/plot.webp", demo: true }],
        suggestions: [],
      }));
      const pop = crops.map((name, i) => ({
        id: i + 1,
        name,
        variety: cycles[i].variety,
        season: cycles[i].season,
        stages: [
          "Land preparation",
          "Planting",
          "Vegetative growth",
          "Harvest",
        ].map((stage, j) => ({
          stage,
          day: ["Before planting", "Day 1", "Day 30", "Maturity"][j],
          activity: [
            "Review soil test and drainage.",
            [
              "Check seedling vigour",
              "Record seed spacing",
              "Inspect nursery beds",
              "Review rhizome quality",
            ][i],
            [
              "Inspect leaves for curling",
              "Count healthy squares",
              "Record tiller density",
              "Inspect leaf colour",
            ][i],
            "Record yield and lot quality.",
          ][j],
          product: [
            "Soil test kit",
            "Plot markers",
            "Monitoring cards",
            "Harvest crates",
          ][j],
        })),
      }));
      return { farmers, cycles, visits, reports, pop, log: [] };
    }
    // Keep the previous localStorage demo intact. First successful save migrates a copy.
    function transaction(value) {
      return $q((resolve, reject) => {
        const open = indexedDB.open("krishikan-fo-demo", 1);
        open.onupgradeneeded = () => open.result.createObjectStore("records");
        open.onerror = open.onblocked = () =>
          reject(new Error("Storage unavailable"));
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction(
            "records",
            value ? "readwrite" : "readonly",
          );
          const records = tx.objectStore("records"),
            read = records.get("workspace");
          let data;
          read.onsuccess = () => {
            try {
              if (value) {
                if ((read.result?.revision || 0) !== (value.revision || 0)) {
                  tx.abort();
                  return;
                }
                data = { ...value, revision: (value.revision || 0) + 1 };
                records.put(data, "workspace");
              } else {
                data =
                  read.result ||
                  JSON.parse(localStorage.getItem(key)) ||
                  seed();
                for (const k of [
                  "farmers",
                  "cycles",
                  "reports",
                  "visits",
                  "pop",
                  "log",
                ])
                  if (!Array.isArray(data[k])) throw Error();
                for (const c of data.cycles)
                  if (!data.farmers.some((p) => p.id === c.farmer))
                    throw Error();
                for (const x of [...data.visits, ...data.reports]) {
                  const c = data.cycles.find((c) => c.id === x.cycle);
                  if (!c) throw Error();
                  x.farmer ??= c.farmer;
                  if (x.farmer === c.farmer) x.snapshot ??= historicalCycle(c);
                }
              }
            } catch {
              tx.abort();
            }
          };
          tx.oncomplete = () => {
            db.close();
            resolve(data);
          };
          tx.onabort = () => {
            db.close();
            reject(new Error("Unable to open or update local data"));
          };
        };
      });
    }
    return { read: () => transaction(), write: transaction };
  });
  app.directive("foDialog", function () {
    return {
      link(s, e) {
        e[0].showModal();
        e.on("cancel", () => s.$evalAsync(() => (s.f.notice = "")));
      },
    };
  });
  app.directive("foFile", function () {
    return {
      link(s, e, attrs) {
        const f = s.f;
        e.on("change", async () => {
          const file = e[0].files[0];
          e[0].value = "";
          if (!file) return;
          const files = s.$eval(attrs.foFile);
          const limit = f.k === "reports" ? 10000000 : 500000;
          const pdf = file.type === "application/pdf";
          const view = f.view;
          f.pending++;
          try {
            if (
              !file.size ||
              file.size > limit ||
              !e[0].accept.split(",").includes(file.type)
            )
              throw Error();
            const url = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onerror = reject;
              reader.onload = () => resolve(reader.result);
              reader.readAsDataURL(file);
            });
            if (pdf) {
              if (!url.startsWith("data:application/pdf;base64,JVBERi0"))
                throw Error();
            } else {
              const img = new Image();
              img.src = url;
              await img.decode();
            }
            if (view !== f.view) return;
            if (f.k === "farmers" && !pdf && files === f.m.images)
              files.length = 0;
            files.push({ name: file.name, url, pdf });
            f.error = "";
          } catch {
            if (view === f.view)
              f.error =
                "Choose a valid JPG or PNG (PDF for documents only), up to " +
                (limit === 500000 ? "500 KB" : "10 MB") +
                ".";
          } finally {
            f.pending--;
            s.$root.$evalAsync();
          }
        });
      },
    };
  });
  // Synthetic examples only. Report values are a snapshot, never edits to the POP catalog.
  function historicalCycle(c) {
    return {
      id: c.id,
      farmer: c.farmer,
      name: c.name,
      season: c.season,
      crop: c.crop,
      variety: c.variety,
      farm: c.farm,
      acres: c.acres,
    };
  }
  const practiceGroups = [
    [
      "Flood irrigation",
      ["Method", "Irrigation status", "Expected harvest (quintals/acre)"],
    ],
    ["Favourable climate conditions", ["Temperature (°C)", "Climate", "Water"]],
    [
      "Favourable soil conditions",
      ["Soil type", "N (kg/ha)", "P (kg/ha)", "K (kg/ha)"],
    ],
    ["Planting material", ["Category", "Plant variety", "Planting season"]],
    [
      "Harvesting",
      ["Duration (months)", "Number of harvests", "Interval (days)"],
    ],
    [
      "Spacing and plant population",
      ["Row to row (cm)", "Plant to plant (cm)", "Plants per acre"],
    ],
    ["Nursery preparation", ["Nursery method", "Germination", "Transplanting"]],
    ["Land preparation", ["Soil preparation", "Bed preparation"]],
    ["Weed management", ["Weeding stage", "Weeding product", "Quantity"]],
    [
      "Pest and disease management",
      ["Pest observation", "Disease observation", "Monitoring product"],
    ],
    ["Daily activities / log", ["Day 0", "Day 30", "Next activity"]],
  ];
  function example(p) {
    const i = p.id - 1;
    return [
      ["Flood irrigation", "Active", [25, 12, 24, 35][i]],
      ["24–32", "Warm", "Check moisture before irrigating"],
      [["Red loam", "Black soil", "Clay loam", "Loam"][i], 375, 175, 195],
      [i === 3 ? "Rhizome" : "Seeds", p.variety, p.season],
      [[5, 6, 4, 8][i], i === 2 ? 1 : 4, 20],
      [
        [60, 90, 20, 45][i],
        [45, 45, 15, 20][i],
        [14990, 9990, 134900, 44965][i],
      ],
      ["Raised beds", "7–10 days", "Record establishment"],
      ["Level and loosen soil", "Check drainage"],
      ["Early growth", "Hand weeder", "1 per crew"],
      ["Inspect leaf surfaces", "Record affected area", "Monitoring cards"],
      [p.stages[0].activity, p.stages[2].activity, p.stages[3].activity],
    ];
  }
  const catalog = [
    {
      name: "Monitoring cards",
      technical: "Sticky trap",
      category: "Monitoring",
    },
    { name: "Soil test kit", technical: "Soil pH assay", category: "Soil" },
    {
      name: "Moisture meter",
      technical: "Capacitive probe",
      category: "Irrigation",
    },
    { name: "Hand weeder", technical: "Manual blade", category: "Tools" },
  ];
  app.component("fieldWorkspace", {
    bindings: { logout: "&" },
    templateUrl: "../field-officer/workspace.html?v=3",
    controller: function ($scope, foStore) {
      const f = this,
        d = (f.db = {}),
        root = "#/field-officer/";
      f.titles = {
        home: "Field Officer",
        farmers: "Farmers",
        cycles: "Crop Cycles",
        visits: "Schedules",
        reports: "Field Reports",
        pop: "View POP",
        more: "More",
      };
      f.previewPDF = (file) => {
        if (!file.url.startsWith("data:application/pdf;base64,")) return;
        const bytes = Uint8Array.from(atob(file.url.split(",")[1]), (ch) =>
          ch.charCodeAt(0),
        );
        const url = URL.createObjectURL(
          new Blob([bytes], { type: "application/pdf" }),
        );
        window.open(url, "_blank", "noopener,noreferrer");
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      };
      f.nav = ["home", "cycles", "visits", "reports", "more"];
      f.links = ["farmers", "cycles", "visits", "reports", "pop"];
      f.descriptions = {
        home: "Your fieldwork, farmers and crop progress in one place.",
        farmers: "Manage farmer profiles, farms and assignments.",
        cycles: "Track crop stages, dates and linked farm records.",
        visits: "Plan field visits and document observations.",
        reports: "Review crop observations, images and recommendations.",
        pop: "Review stage-by-stage practice guidance for each crop.",
        more: "Explore the tools available to your field team.",
      };
      f.quickActions = [
        { label: "New schedule", help: "Plan a field visit", route: "visits", id: "new", icon: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h3m-3 4h7" },
        { label: "Register farmer", help: "Add a farmer and farm", route: "farmers", id: "new", icon: "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M19 8v6m-3-3h6" },
        { label: "Create report", help: "Record crop observations", route: "reports", id: "new", icon: "M4 19V5m0 14h16M8 15l3-4 3 2 5-7M16 6h3v3" },
        { label: "View farmers", help: "Open assigned profiles", route: "farmers", icon: "M3 20v-1.5A3.5 3.5 0 0 1 6.5 15h5a3.5 3.5 0 0 1 3.5 3.5V20M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M17 11a3 3 0 0 0 0-6M18 15a3.5 3.5 0 0 1 3 3.5V20" },
      ];
      f.exploreCards = [
        { title: "Farmer Management", description: "Profiles, farms and crop-cycle links", route: "farmers", image: "../field-officer/photos/farmers.webp", icon: "M3 20v-1.5A3.5 3.5 0 0 1 6.5 15h5a3.5 3.5 0 0 1 3.5 3.5V20M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M17 11a3 3 0 1 0 0-6M18 15a3.5 3.5 0 0 1 3 3.5V20" },
        { title: "Crop-Cycle Management", description: "Seasons, crop details and status", route: "cycles", image: "../field-officer/photos/cycles.webp", icon: "M3 21L17 7M6 18Q0 3 21 3Q22 23 6 18Z" },
        { title: "Field Visit Documentation", description: "Schedule visits and record findings", route: "visits", image: "../field-officer/photos/team.webp", icon: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15l3 3 5-6" },
        { title: "Field Reports", description: "Review observations and suggestions", route: "reports", image: "../field-officer/photos/reports.webp", icon: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h4" },
        { title: "View POP", description: "Open crop-stage recommendations", route: "pop", image: "../field-officer/photos/pop.webp", icon: "M12 3v18M5 8c4-3 10-3 14 0M4 12c5-3 11-3 16 0M5 16c4-3 10-3 14 0M7 20c3-2 7-2 10 0" },
        { title: "Farmer Registration", description: "Register a farmer and farmland", route: "farmers", id: "new", image: "../field-officer/photos/register.webp", icon: "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M19 8v6m-3-3h6" },
      ];
      const photo = (key) => "../field-officer/photos/" + key + ".webp";
      f.cropName = (x) => x?.crop || f.cycle(x)?.crop || x?.name;
      f.hasCropPhoto = (x) => crops.includes(f.cropName(x));
      f.cropPhoto = (x) => photo(f.hasCropPhoto(x) ? f.cropName(x).toLowerCase() : "field");
      f.cardPhoto = (x) => f.k === "farmers"
        ? f.profilePhoto(x) || photo(["field", "plot", "harvest", "tools", "water", "visits"][(x.id - 1) % 6])
        : f.cropPhoto(x);
      f.previewImage = (pic) => pic.name === "Crop sample" && pic.url === "assets/238_10528_imgCropPhoto.png"
        ? photo("plot") : pic.url;
      f.photoLabel = (pic) => pic.demo || pic.url?.startsWith("assets/")
        ? "Demo image" : "Uploaded photo";
      f.profilePhoto = (x) => x?.images?.find((pic) => pic.url && !pic.pdf)?.url || "";
      f.statusTone = (x) => {
        const value = x.health || x.status;
        if (f.k === "reports")
          return ({ Healthy: "success", Watch: "warning", "Needs Attention": "error", "Needs attention": "error" })[value] || "info";
        if (f.k === "visits")
          return ({ Completed: "success", Scheduled: "info", Pending: "warning" })[value] || "info";
        return ({ Active: "success", Planned: "warning", Inactive: "info" })[value] || "info";
      };
      f.find = (k, id) => d[k].find((x) => x.id === +id);
      f.cycle = (x) => x?.snapshot || f.find("cycles", x?.cycle);
      f.owner = (x) => f.find("farmers", x.farmer || f.cycle(x)?.farmer);
      f.label = (x) => x.name || f.owner(x)?.name;
      f.subtitle = (x) =>
        [
          f.cycle(x)?.crop,
          x.variety,
          x.village,
          x.date,
          x.time,
          x.farm,
          x.start,
        ]
          .filter(Boolean)
          .join(" · ");
      f.next = () =>
        d.visits
          .filter((x) => x.status === "Scheduled")
          .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      f.active = () => d.cycles.filter((x) => x.status === "Active");
      f.related = (x) => d.cycles.filter((c) => c.farmer === x.id);
      f.go = (k, id = "", action = "") => {
        if (!f.ready || f.busy || f.pending) return;
        history.pushState(
          null,
          "",
          root + [k, id, action].filter(Boolean).join("/"),
        );
        route();
      };
      f.numeric = (g, i) =>
        g === 4 || g === 5 || (g === 0 && i === 2) || (g === 2 && i > 0);
      f.hasFilters = () => Object.values(f.q).some(Boolean);
      f.pending = 0;
      f.groups = practiceGroups;
      f.example = example;
      f.catalog = catalog;
      f.queries = {};
      f.subset = (k, s) => {
        f.queries[k] = s ? { status: s } : {};
        f.go(k);
      };
      f.reset = () => {
        if (f.k === "pop") f.selection = null;
        angular.copy({}, f.q);
        f.filter = false;
        f.sort = "";
        f.page = 0;
      };
      f.countActive = () =>
        d.farmers.filter((p) => f.related(p).some((c) => c.status === "Active"))
          .length;
      f.applySearch = () => {
        f.queries.cycles = { search: f.searchText, status: f.homeStatus || "" };
        f.go("cycles");
      };
      f.matchProduct = (product) =>
        product[f.searchMode]
          .toLowerCase()
          .includes((f.productQuery || "").trim().toLowerCase());
      f.toggleSuggestion = () => {
        f.showSuggestion = !f.showSuggestion;
        f.suggestion = { quantity: 1 };
        f.productQuery = "";
        f.searchMode = "name";
        f.error = "";
      };
      f.addProduct = () => {
        const s = f.suggestion;
        if (
          !s.product ||
          !s.note?.trim() ||
          !s.quantity ||
          s.quantity < 1 ||
          !Number.isInteger(s.quantity)
        ) {
          f.error = "Choose a product, whole quantity and notes.";
          return false;
        }
        const product = catalog.find((x) => x.name === s.product);
        f.m.suggestions.push({
          ...s,
          category: product.category,
          technical: product.technical,
        });
        f.suggestion = { quantity: 1 };
        f.error = "";
        return true;
      };
      f.yardAdd = () => {
        if (!f.yard.name?.trim() || !f.yard.village)
          return (f.error = "Enter a drying yard and village.");
        f.m.yards.push(f.yard);
        f.yard = {};
        f.error = "";
      };
      f.addWarehouse = () => {
        if (!f.warehouse || f.m.warehouses.includes(f.warehouse))
          return (f.error = "Select a warehouse not already added.");
        f.m.warehouses.push(f.warehouse);
        f.warehouse = "";
        f.error = "";
      };
      f.locked = (a) =>
        !!f.item &&
        (a.key === "farmer" ||
          a.key === "cycle" ||
          (f.k === "cycles" && a.key === "crop" && f.linked));
      f.selectPop = (c) => {
        if (c) {
          f.selection = c;
          f.go("pop", f.popFor(c).id);
        }
      };
      f.newInfo = () => {
        const c = f.cycle(f.m);
        if (!c) return;
        const p = f.popFor(c);
        if (!p) return;
        if (f.k === "reports") {
          f.m.practice = example(p);
          f.m.practice[3][1] = c.variety;
          f.m.practice[3][2] = c.season;
          f.m.reportName = c.name;
          f.m.reportStatus = "Active";
        }
      };
      f.saveWeather = () => {
        if (
          !f.m.weatherStart ||
          !f.m.weatherEnd ||
          f.m.weatherEnd < f.m.weatherStart
        )
          return (f.error = "Check the weather date range.");
        f.error = "";
        f.weatherNotice =
          "Weather dates validated. Save the cycle to keep these changes.";
      };
      f.back = () => {
        if (f.edit && f.item) return f.go(f.k, f.item.id);
        if (f.item || f.edit) return f.go(f.k);
        f.go("home");
      };
      f.metric = (n) =>
        f.subset(
          n,
          n === "cycles" ? "Active" : n === "visits" ? "Scheduled" : "",
        );

      f.sortKey = (x) =>
        f.sort === "name"
          ? f.label(x)
          : f.sort === "recent"
            ? x.date || x.start || String(x.id).padStart(9, "0")
            : 0;
      $scope.$watchCollection(
        () => f.q,
        () => {
          f.page = 0;
        },
      );
      f.changePage = (delta) => {
        f.page += delta;
        window.scrollTo(0, 0);
      };
      f.visible = (x) =>
        Object.entries(f.q).every(
          ([key, value]) =>
            !value ||
            (key === "search"
              ? Object.values({
                  ...x,
                  associated:
                    f.k === "farmers"
                      ? f
                          .related(x)
                          .map((c) => c.crop)
                          .join(" ")
                      : "",
                  owner: f.owner(x)?.name,
                  place: f.owner(x)?.village,
                  cropName: f.cycle(x)?.crop,
                })
                  .join(" ")
                  .toLowerCase()
                  .includes(value.toLowerCase())
              : key === "id"
                ? x.id === +value
                : key === "cycle" && f.k === "farmers"
                  ? f.related(x).some((c) => c.id === +value)
                  : key === "farmer" && f.k !== "cycles"
                    ? f.owner(x)?.id === +value
                    : String(x[key]) === String(value)),
        );
      const farmerOptions = () => d.farmers.map((x) => [x.id, x.name]);
      const cycleOptions = () =>
        d.cycles.map((x) => [x.id, x.name + " · " + f.owner(x).name]);
      const field = (key, label, type = "text", optional = false) => ({
        key,
        label,
        type: Array.isArray(type) ? "select" : type,
        options: Array.isArray(type)
          ? type.map((x) => (Array.isArray(x) ? x : [x, x]))
          : [],
        optional,
      });
      const yes = ["Yes", "No"],
        date = field("date", "Date", "date"),
        status = field("status", "Status", ["Active", "Planned", "Inactive"]),
        condition = field("health", "Crop health", health),
        village = field("village", "Village", villages),
        assigned = field("officer", "Field officer", [officer]),
        type = field("type", "Schedule type", ["Visit based", "Task based"]),
        area = field("acres", "Area (acres)", "number"),
        farm = field("farm", "Farmland"),
        group = field("group", "FPO", ["Green Valley FPO", "Prakasam FPO"]);
      f.familyFields = [
        field("relation", "Relationship", [
          "Parent",
          "Spouse",
          "Child",
          "Sibling",
        ]),
        field("name", "Member name"),
        field("dob", "Date of birth", "date"),
        field("nominee", "Nominee", yes),
      ];
      function route() {
        f.view = (f.view || 0) + 1;
        const [k, id, action] = location.hash.slice(root.length).split("/");
        f.k = Object.hasOwn(f.titles, k) ? k : "home";
        f.list = d[f.k];
        f.q = f.queries[f.k] ??= {};
        f.filter = false;
        f.page = 0;
        f.sort = "";
        f.error = "";
        f.message = f.flash;
        f.flash = "";
        f.step = 0;
        f.member = {};
        f.memberIndex = null;
        f.suggestion = {};
        f.stage = 0;
        f.showSuggestion = false;
        f.item = f.list && f.find(f.k, id);
        f.edit =
          !!f.list &&
          k !== "pop" &&
          (id === "new" || (!!f.item && action === "edit"));
        f.m = angular.copy(
          f.item ||
            (k === "farmers" && d.draft) || {
              officer,
              status: k === "visits" ? "Scheduled" : "Active",
              date: day(),
              family: [],
              images: [],
              documents: [],
              suggestions: [],
              state: "Andhra Pradesh",
              district: "Prakasam",
              block: "Dornala",
            },
        );
        if (f.edit && id === "new" && action) {
          if (k === "cycles" && f.find("farmers", action)) {
            f.m.farmer = +action;
            f.changed({ key: "farmer" }, f.m);
          } else if (
            ["visits", "reports"].includes(k) &&
            f.find("cycles", action)
          )
            f.m.cycle = +action;
        }
        d.farmers.forEach((p) => {
          p.kco ??= p.village + " KCO";
        });
        const farmer = field("farmer", "Farmer", farmerOptions()),
          cycle = field("cycle", "Crop cycle", cycleOptions()),
          crop = field("crop", "Crop", crops),
          obs = field("observation", "Crop observations", "textarea");
        f.filters = {
          farmers: [
            cycle,
            village,
            group,
            field("id", "Farmer name", farmerOptions()),
            field("kco", "KCO", [
              "Dornala KCO",
              "Markapur KCO",
              "Giddalur KCO",
            ]),
          ],
          cycles: [farmer, crop, status],
          reports: [cycle, farmer, date, assigned, condition],
          visits: [
            cycle,
            farmer,
            date,
            type,
            field("status", "Visit status", ["Scheduled", "Completed"]),
          ],
          pop: [field("name", "Crop", crops)],
        }[k];
        f.sections = {
          farmers: [
            [
              "Personal information",
              field("first", "First name"),
              field("middle", "Middle name", "text", true),
              field("last", "Last name"),
              field("dob", "Date of birth", "date"),
              field("gender", "Gender", ["Female", "Male", "Other"]),
              field("mobile", "Mobile number", "tel"),
            ],
            ["Family information"],
            [
              "Present address",
              field("address", "Address line 1"),
              field("street", "Street"),
              field("pin", "PIN code", "tel"),
              field("state", "State", ["Andhra Pradesh"]),
              field("district", "District", ["Prakasam"]),
              field("block", "Block", villages),
              village,
              group,
              farm,
              area,
            ],
            [
              "Farm machinery",
              field("tractor", "Own tractor?", yes),
              field("sprayer", "Own sprayer?", yes),
              field("rental", "Rent sprayer?", yes),
              field("machinery", "Other machinery", "text", true),
              field("tank", "Tank size (L)", "number", true),
              field("cost", "Hourly rental (₹)", "number", true),
            ],
            ["Photo and documents"],
            ["Review registration"],
          ],
          cycles: [
            [
              "Crop cycle details",
              field("name", "Cycle name"),
              farmer,
              crop,
              field("variety", "Variety"),
              field("season", "Season", ["Rabi", "Kharif", "Summer"]),
              field("start", "Start date", "date"),
              field("end", "End date", "date"),
              farm,
              area,
              assigned,
              field("interval", "Call interval (days)", "number"),
              status,
            ],
          ],
          visits: [
            [
              "Field visit schedule",
              farmer,
              cycle,
              date,
              field("time", "Visit time", "time"),
              type,
              field("notes", "Actions and notes", "textarea"),
              field("status", "Visit status", ["Scheduled", "Completed"]),
              { ...obs, optional: true },
            ],
          ],
          reports: [
            ["Report details", farmer, cycle, date, condition, obs, assigned],
          ],
        }[k];
        if (f.edit && f.k === "farmers" && f.item) f.edit = false;
        f.m.images ||= [];
        f.m.documents ||= [];
        if (f.edit && f.m.cycle) f.m.farmer = f.owner(f.m)?.id;
        f.details = f.sections?.flat().filter((a) => a.key) || [];
        f.title = f.edit
          ? (f.item ? "Edit " : "Create ") +
            {
              farmers: "registration",
              cycles: "crop cycle",
              visits: "schedule",
              reports: "report",
            }[k]
          : f.item
            ? f.label(f.item)
            : f.titles[f.k];
        if (f.edit && k === "farmers") f.title = "Register farmer";
        if (f.list && id && !f.item && !f.edit)
          f.error = "Record unavailable. Choose another record.";
        f.mode =
          f.item &&
          k === "reports" &&
          ["images", "suggestions"].includes(action)
            ? action
            : "";
        if (f.mode) {
          f.edit = true;
          f.title =
            f.mode === "images"
              ? "Field Report Images"
              : "Field Report Suggestions";
        }
        f.linked =
          f.item &&
          [...d.reports, ...d.visits].some((x) => x.cycle === f.item.id);
        f.yard = {};
        f.warehouse = "";
        f.weatherNotice = "";
        f.m.yards ??= [];
        f.m.warehouses ??= [];
        f.m.suggestions ??= [];
        f.searchMode = "name";
        f.productQuery = "";
        f.suggestion = { quantity: 1 };
        if (k === "cycles" && f.edit) {
          f.m.weather ??= "No";
          f.m.district ??= "Prakasam";
          f.m.state ??= "Andhra Pradesh";
          f.m.block ??= villages[0];
          f.m.popId ??= f.popFor(f.m)?.id;
        }
        if (k === "visits" && f.edit) {
          f.m.until ??= f.m.date;
          f.m.creator ??= officer;
        }
        if (k === "reports" && f.edit && !f.mode && !f.m.practice) f.newInfo();
        if (k === "pop" && f.item) {
          f.practice = example(f.item);
          f.income = [250000, 120000, 95000, 185000][f.item.id - 1];
        }
        if (
          f.item &&
          ["visits", "reports"].includes(k) &&
          f.item.farmer !== f.find("cycles", f.item.cycle).farmer
        ) {
          f.conflict = true;
          f.edit = false;
          f.error =
            "Historical owner differs from the current cycle. Editing is locked pending review.";
        } else f.conflict = false;
        if (f.item?.status === "Completed" && k === "visits") {
          f.edit = false;
          if (action === "edit")
            f.error = "Completed visit records are locked.";
        }
        if (f.item && k === "farmers" && action === "edit")
          f.error =
            "Farmer editing requires permission and is unavailable in this demo.";
        f.notice = f.nextNotice;
        f.nextNotice = "";
        setTimeout(
          () =>
            document.querySelector(".fo h1")?.focus({ preventScroll: true }),
          0,
        );
        window.scrollTo(0, 0);
      }
      f.options = (a, obj) =>
        a.key === "cycle" && obj === f.m && obj.farmer
          ? a.options.filter(
              (o) => f.find("cycles", o[0]).farmer === obj.farmer,
            )
          : a.options;
      f.changed = (a, obj) => {
        if (obj === f.m && a.key === "crop") obj.popId = f.popFor(obj)?.id;
        if (obj === f.m && a.key === "cycle") f.newInfo();
        if (obj === f.m && a.key === "date" && f.k === "visits" && !f.item)
          obj.until = obj.date;
        if (obj === f.m && a.key === "farmer") {
          if (f.k !== "cycles") obj.cycle = null;
          let p = f.find("farmers", obj.farmer);
          if (p && f.k === "cycles") {
            obj.farm = p.farm;
            obj.acres = p.acres;
          }
        }
      };
      f.display = (a, obj) =>
        a.key === "cycle" && obj.snapshot
          ? obj.snapshot.name + " · " + f.owner(obj).name
          : a.options.find((o) => o[0] === obj[a.key])?.[1] || obj[a.key];
      f.persist = (data, done) => {
        if (f.busy || f.pending) return;
        f.busy = true;
        const view = f.view;
        foStore
          .write(data)
          .then((saved) => {
            Object.assign(d, saved);
            if (!saved.draft) delete d.draft;
            f.busy = false;
            if (view === f.view) done();
            else route();
          })
          .catch(() => {
            f.error =
              "Could not save. Check available storage or reload if another tab updated this demo. Your changes are still in this form.";
          })
          .finally(() => {
            f.busy = false;
          });
      };
      f.saveDraft = () =>
        f.persist({ ...d, draft: angular.copy(f.m) }, () => {
          f.message = "Progress saved on this device.";
          f.error = "";
          window.scrollTo(0, 0);
        });
      f.editMember = (i) => {
        angular.copy(f.m.family[i], f.member);
        f.memberIndex = i;
      };
      f.clearMember = () => {
        angular.copy({}, f.member);
        f.memberIndex = null;
        f.error = "";
      };
      f.addMember = () => {
        if (
          !f.member.name ||
          !f.member.relation ||
          !f.member.nominee ||
          !f.member.dob ||
          f.member.dob > day()
        )
          return (f.error =
            "Complete the family details with a valid birth date.");
        if (f.memberIndex != null) {
          f.m.family[f.memberIndex] = angular.copy(f.member);
          f.memberIndex = null;
        } else f.m.family.push(angular.copy(f.member));
        angular.copy({}, f.member);
        f.error = "";
      };
      f.save = () => {
        let m = angular.copy(f.m),
          k = f.k;
        if (!f.mode) {
          const required = f.sections[f.step]
            .slice(1)
            .filter((a) => !a.optional);
          const missing = required.find(
            (a) => m[a.key] == null || String(m[a.key]).trim() === "",
          );
          if (missing)
            return (f.error =
              "Complete " + missing.label + " before continuing.");
        }
        if (m.dob >= day())
          return (f.error = "Enter a birth date in the past.");
        if (k === "farmers") {
          if (
            f.step === 1 &&
            (f.memberIndex != null || Object.values(f.member).some(Boolean))
          )
            return (f.error = "Add the family member or clear the fields.");
          if (f.step < 5) {
            f.step++;
            f.error = "";
            window.scrollTo(0, 0);
            return;
          }
          m.kco = m.village + " KCO";
          m.name = [m.first, m.middle, m.last].filter(Boolean).join(" ");
        }
        if (k === "cycles" && m.end <= m.start)
          return (f.error = "End date must follow start date.");
        if (k === "visits" && m.status === "Completed" && !m.observation)
          return (f.error =
            "Record crop observations before completing a visit.");
        if (
          f.pending ||
          f.busy ||
          f.conflict ||
          f.item?.submitted ||
          f.item?.status === "Completed"
        )
          return;
        if (
          f.item &&
          ["cycles", "reports", "visits"].includes(k) &&
          (m.farmer !== f.item.farmer || m.cycle !== f.item.cycle)
        )
          return (f.error = "Reassignment is locked.");
        if (
          ["reports", "visits"].includes(k) &&
          (!f.cycle(m) ||
            m.farmer !== f.cycle(m).farmer ||
            m.farmer !== f.find("cycles", m.cycle)?.farmer)
        )
          return (f.error = "Select a matching farmer and cycle.");
        if (k === "cycles") {
          if (f.item && f.linked && m.crop !== f.item.crop)
            return (f.error = "Crop changes are locked for linked cycles.");
          if (!f.popFor(m) || m.popId !== f.popFor(m).id)
            return (f.error = "Select a matching POP.");
          if (
            m.weather === "Yes" &&
            (!m.weatherStart || !m.weatherEnd || m.weatherEnd < m.weatherStart)
          )
            return (f.error = "Check the weather date range.");
          if (f.yard.name || f.yard.village || f.warehouse)
            return (f.error =
              "Add or clear the pending yard or warehouse first.");
        }
        if (k === "visits") {
          if (!m.until || m.until < m.date)
            return (f.error = "End date must not precede the visit date.");
          if (m.status === "Completed") m.submitted = new Date().toISOString();
        }
        if (["reports", "visits"].includes(k))
          m.snapshot ??= historicalCycle(f.cycle(m));
        const added = f.showSuggestion || f.mode === "suggestions";
        if (f.showSuggestion) {
          if (!f.addProduct()) return;
          m.suggestions = angular.copy(f.m.suggestions);
          f.showSuggestion = false;
        }
        if (
          f.mode === "suggestions" &&
          m.suggestions.length <= (f.item.suggestions || []).length
        )
          return (f.error = "Add a product suggestion before creating.");
        m.id = m.id || Math.max(0, ...f.list.map((x) => x.id)) + 1;
        let data = { ...d, [k]: [m, ...f.list.filter((x) => x.id !== m.id)] };
        if (k === "farmers") delete data.draft;
        const msg =
          {
            farmers: "Farmer registered",
            cycles: "Crop cycle saved",
            visits: "Visit saved",
            reports: "Report saved",
          }[k] +
          " · " +
          f.label(m);
        data.log = [msg, ...d.log].slice(0, 6);
        f.persist(data, () => {
          f.flash = msg + " · Saved on this device only";
          f.nextNotice =
            k === "visits"
              ? m.submitted
                ? "Visit submitted locally"
                : !f.item
                  ? "Schedule Created"
                  : ""
              : k === "reports"
                ? !f.item
                  ? "Report Created"
                  : added
                    ? "Suggestion Added"
                    : ""
                : "";
          f.go(k, m.id);
        });
      };
      f.popFor = (c) => d.pop.find((p) => p.name === c?.crop);
      function update() {
        if (f.ready) $scope.$evalAsync(route);
      }
      f.load = () => {
        f.loadError = false;
        f.ready = false;
        foStore
          .read()
          .then((data) => {
            Object.assign(d, data);
            route();
            f.ready = true;
          })
          .catch(() => {
            f.loadError = true;
          });
      };
      this.$onInit = () => {
        f.load();
        window.addEventListener("hashchange", update);
      };
      this.$onDestroy = () => window.removeEventListener("hashchange", update);
    },
  });
})();
