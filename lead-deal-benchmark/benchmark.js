(function () {
  "use strict";
  const config = window.LEAD_DEAL_BENCHMARK;
  const $ = (id) => document.getElementById(id);
  const make = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
  const add = (parent, tag, className, text) => { const node = make(tag, className, text); parent.append(node); return node; };
  const addLink = (parent, source) => {
    const link = add(parent, "a", "", source.label);
    link.href = source.url; link.target = "_blank"; link.rel = "noopener noreferrer";
    return link;
  };

  [`법령 확인일 ${config.lawCheckedAt}`, `업종 ${config.industries.length}개`, "법률 자문이 아닌 참고 자료"].forEach((text) => $("meta").append(make("span", "pill", text)));

  config.plans.forEach((plan, index) => {
    const card = make("article", "plan");
    add(card, "span", "step", String(index + 1)); add(card, "h3", "", plan.name); add(card, "p", "", plan.when);
    const dl = add(card, "dl");
    [["보수 방식", plan.pay], ["좋은 점", plan.benefit], ["준비할 것", plan.prepare], ["알아둘 점", plan.note]].forEach(([term, desc]) => { add(dl, "dt", "", term); add(dl, "dd", "", desc); });
    $("plans").append(card);
  });
  config.diagnosticQuestions.forEach((question, index) => { const li = add($("questions"), "li"); add(li, "b", "", `0${index + 1}`); add(li, "span", "", question); });

  Object.values(config.verdicts).forEach((verdict) => { const li = add($("legend"), "li"); add(li, "span", "tag", verdict.label); add(li, "span", "", verdict.meaning); });

  config.industries.forEach((item) => $("industryFilter").append(new Option(item.name, item.name)));
  function renderRows(filter) {
    $("industryRows").replaceChildren();
    config.industries.filter((item) => !filter || item.name === filter).forEach((item) => {
      const row = make("tr");
      const name = add(row, "th", "", item.name); name.scope = "row";
      add(add(row, "td"), "span", `tag ${item.verdict}`, config.verdicts[item.verdict].label);
      add(row, "td", "", item.reason);
      add(row, "td", "", item.settle);
      add(row, "td", "", item.check);
      const basis = add(row, "td", "basis");
      if (!item.sources.length) basis.textContent = "근거 부족 — 추천하지 않음";
      item.sources.forEach((key) => addLink(add(basis, "div"), config.sources[key]));
      $("industryRows").append(row);
    });
  }
  renderRows("");
  $("industryFilter").addEventListener("change", (event) => renderRows(event.target.value));

  config.commonSources.forEach((key) => { const box = add($("common"), "p"); addLink(box, config.sources[key]); box.append(` — ${config.sources[key].says}`); });
  Object.values(config.sources).forEach((source) => { const li = add($("sourceList"), "li"); add(li, "span", "tag", source.type); li.append(" "); addLink(li, source); add(li, "p", "", source.says); });

  const max = Math.max(...config.industries.map((item) => item.count));
  config.industries.forEach((item) => {
    const row = add($("counts"), "li");
    add(row, "span", "", item.name);
    const bar = add(row, "span", "bar"); add(bar, "span").style.width = `${(item.count / max) * 100}%`;
    add(row, "b", "", `${item.count}건`);
  });
  config.terms.forEach((text) => add($("terms"), "li", "", text));
  $("countNote").textContent = `${config.source.label} 게시판의 최신 글 ${config.source.posts}건(${config.source.pages}페이지)을 ${config.source.collectedAt}에 확인해 사이트가 표시한 업종별로 셌습니다. 게시판 전체가 아닌 일부이고 반복해서 올라온 글도 포함됩니다. 추천 근거로는 쓰지 않았습니다.`;
})();
