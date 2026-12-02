# 四六级 & 托福「12大场景 × 135核心派生树」V3 主数据与使用手册

> **线上快筛台地址**：`https://aranlau.github.io/Redesigned-Couscous/`（源码仓库：`https://github.com/AranLau/Redesigned-Couscous`）  
> **底层词源基准**：静态烘焙开源词库 [mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists/tree/master) 共 **7,810 个独立考纲词**——四级（`CET4_edited.txt`，4,531 词）、六级（`CET6_edited.txt`，2,219 词）、托福（`TOEFL.txt`，4,510 词）及纯托福攻关单（`TOEFL_delete_CET4+6.txt`，1,520 词）。  
> **归类原则**：**保派生树完整**——每棵词根派生树完整归入最契合它的唯一主场景章，一次打穿整串同根派生词，拒绝把同一词根拆碎到多个章节。

## 零、 V3 每日 30 分钟闭环使用方案（防假熟升级版 SOP · 支持 `assets/config.js` 一键调参）

1. **Step 1｜按树连坐快筛 + 大树 3 词守门抽查（5–8 分钟）**：
   - 在网页端进入当前推进的场景章（如 `Ch01`，顶栏支持切换 **明亮 / 黑暗 / 系统（默认）** 外观模式），以「派生树卡」为单位扫视。
   - 整棵树词条都熟悉的，点树头 `🔘 整树稳了`：若开启了 **「🛡️ 大树3词守门」** 且该树 ≥ 6 词，系统会优先挑出 3 个高危/进阶派生词做 8 秒快问——3 连全破整树转稳，答错则仅将该漏网词精准截留为 `🟡夹` 并打上 `⚡曾错` 橙标，防止因认识词根而手滑放走熟词僻义。
2. **Step 2｜抽取 12–15 词微批次实战篮语境混聊（18–20 分钟）**：
   - 点击顶部 `🎯 从本章盲区抽 12–15 词入篮`，系统按派生树成串抽出同场景盲区词，一键复制生成的 `@gmw` 陪聊指令贴到对话框或本笔记本（先用 1 分钟点破词根 + 词缀算子，再每次自然嵌入 4–5 词做场景中英混聊）。
3. **Step 3｜60 秒穿插复测验收销账（替代盲目全转稳）**：
   - 聊熟切回网页点击 `⚡ 验收销账`（或抽屉内 `⚡ 60秒穿插验收销账`），可选三种题型：**看词选义（近义分词去重）**、**看义选词（同根异缀兄弟词辨析）**、**⌨️ 词根骨架拼写**。
   - **穿插复测与三级自动落账**：一次盲答破甲 → 自动转 `🔘稳`；答错或看提示 → 自动记入 `⚡曾错` 闪电橙标并插入 2 个间隔缓冲词后复测，复测救回记为 `🟡夹`（防短时记忆假熟），复测未过则锁入 `🔴盲` 留在篮内重练；`CET4V2:` 2-bit 压缩存档码自动同步，零体积膨胀。

## Chapter 00｜36 个高频词缀算子速查表（拼装公式底座）

| 算子类别 | 词缀算子 | 核心语义变换 | 典型考纲词示例 |
| :--- | :--- | :--- | :--- |
| A. 方向与空间位置算子 | **re-** | 向后；再次 (back, again) | retract (撤回), rebuild (重建), reflect (反射/反思) |
| A. 方向与空间位置算子 | **pre-** | 在前；预先 (before) | predict (预测), preliminary (初步的), prevent (预防) |
| A. 方向与空间位置算子 | **pro-** | 向前；赞成 (forward, forth) | promote (促进/晋升), prospect (前景), propel (推进) |
| A. 方向与空间位置算子 | **sub- (suc-/sup-)** | 在下；次级 (under, below) | submit (提交/屈服), subtract (减去), suppress (压制) |
| A. 方向与空间位置算子 | **super- / sur-** | 在上；超越 (above, over) | supervise (监督), surpass (超越), surplus (盈余) |
| A. 方向与空间位置算子 | **trans-** | 跨越；转换 (across, beyond) | transform (转换), transmit (传输), transcend (超越) |
| A. 方向与空间位置算子 | **inter-** | 在…之间；相互 (between, among) | interfere (干扰), interact (交互), interval (间隔) |
| A. 方向与空间位置算子 | **ex- / e-** | 向外；前任 (out, out of) | extract (提取), exclude (排除), emit (发射/散发) |
| A. 方向与空间位置算子 | **in- / im- (向内)** | 向内；进入 (in, into) | inspect (检查), import (进口/导入), impose (强加) |
| A. 方向与空间位置算子 | **ad- (ac-/ap-/at-)** | 朝向；加强 (to, toward) | attract (吸引), approach (接近), adjust (校准) |
| A. 方向与空间位置算子 | **ab- / abs-** | 离开；偏离 (away from) | abstract (抽象的), abnormal (异常的), absent (缺席的) |
| A. 方向与空间位置算子 | **con- / com- / col-** | 共同；全部 (together, thoroughly) | contract (收缩/合同), compile (编译/汇编), collapse (坍塌) |
| A. 方向与空间位置算子 | **de-** | 向下；去除；反转 (down, away) | derive (源于), depress (压抑), decode (解码) |
| A. 方向与空间位置算子 | **per-** | 贯穿；彻底 (through, thoroughly) | persist (持续), penetrate (穿透), permanent (永久的) |
| A. 方向与空间位置算子 | **circum-** | 环绕；周围 (around) | circumstance (环境/境况), circuit (回路), circulate (循环) |
| A. 方向与空间位置算子 | **para-** | 在旁；辅助；平行 (beside, parallel) | parallel (平行的), parameter (参数), paradox (悖论) |
| B. 否定、反转与程度算子 | **un-** | 不；解开动作 (not, reverse) | uncertain (不确定的), unlock (解锁), unprecedented (史无前例的) |
| B. 否定、反转与程度算子 | **dis-** | 分开；否定；取消 (apart, not) | distract (分心), dismiss (解散/驳回), disclose (披露) |
| B. 否定、反转与程度算子 | **in- / im- / il- / ir-** | 不；无 (not) | inevitable (必然的), irregular (不规则的), illiterate (文盲的) |
| B. 否定、反转与程度算子 | **non-** | 非；无 (not, absence of) | nonsense (废话), nonprofit (非营利的), nonverbal (非语言的) |
| B. 否定、反转与程度算子 | **contra- / counter-** | 反对；逆向 (against) | contradict (反驳/矛盾), counteract (抵消), counterpart (对应方) |
| B. 否定、反转与程度算子 | **anti-** | 抗；防；反 (against, opposite) | anticipate (预期/先于行动), antibiotic (抗生素), anxiety-free |
| B. 否定、反转与程度算子 | **mis-** | 错误；不当 (wrongly, badly) | mislead (误导), misinterpret (误解), misfortune (不幸) |
| B. 否定、反转与程度算子 | **mal-** | 坏；恶；失调 (bad, ill) | malfunction (故障), malnutrition (营养不良), malicious (恶意的) |
| B. 否定、反转与程度算子 | **over-** | 过度；越过；覆盖 (excessive, above) | override (强制覆盖), overwhelm (压倒), overlook (忽视/俯瞰) |
| B. 否定、反转与程度算子 | **under-** | 不足；在下 (insufficient, beneath) | underestimate (低估), undergo (经历), underlying (底层的) |
| C. 词性转换后缀算子 | **-tion / -sion** | 名词：动作过程或结果 | extraction (提取), regulation (调节/法规), tension (张力) |
| C. 词性转换后缀算子 | **-ity / -ty** | 名词：抽象性质或状态 | stability (稳定性), ambiguity (模糊性), capacity (容量) |
| C. 词性转换后缀算子 | **-ment** | 名词：行为结果或手段 | adjustment (调整), commitment (承诺/投入), fragment (碎片) |
| C. 词性转换后缀算子 | **-ance / -ence** | 名词：状态、性质或持续行为 | persistence (持久化/坚持), reluctance (勉强), accordance (一致) |
| C. 词性转换后缀算子 | **-ive** | 形容词/名词：有…倾向或功能的 | compulsive (强迫的), incentive (激励), perspective (视角) |
| C. 词性转换后缀算子 | **-able / -ible** | 形容词：可被…的；具备…能力的 | sensible (明智的), vulnerable (脆弱的), inevitable (不可避免的) |
| C. 词性转换后缀算子 | **-ous / -ious** | 形容词：充满…的；具有…特征的 | ambiguous (模棱两可的), tedious (冗长乏味的), rigorous (严密的) |
| C. 词性转换后缀算子 | **-al / -ial** | 形容词/名词：属于…的；过程名词 | structural (结构的), manual (手动的), proposal (提案) |
| C. 词性转换后缀算子 | **-ate** | 动词/形容词：使成为…；具有…状态的 | regulate (调节), fluctuate (波动), deliberate (深思熟虑的) |
| C. 词性转换后缀算子 | **-ize / -ise** | 动词：使…化；执行某处理 | normalize (归一化), synchronize (同步), prioritize (排优先级) |

## Chapter 01–11｜按 11 大核心场景组织的 135 棵完整词根派生树
（注：`Ch12` 在网页中专门承接跨场景高频多义原生词微簇，不强拆拉丁词根）

### Ch01｜系统、架构与控制调节（A轨·本命高能区 · 共 12 棵核心词根树）
> **场景语境锚点**：AI Agent 管线、二阶控制论、系统容错与架构重构

- [ ] **#005 `struct` = 建造 / 搭建 (build, arrange)**
  - con- (共同) + struct → **construct**（建造 / 构建概念）↳ *construction, constructive*
  - in- (向内) + struct → **instruct**（指导 / 指示）↳ *instruction, instructor*
  - de- (向下/毁) + struct → **destroy / destruct**（破坏 / 销毁）↳ *destruction, destructive*
  - ob- (迎面/堵) + struct → **obstruct**（阻碍 / 堵塞）↳ *obstruction*
  - infra- (底层) + struct → **infrastructure**（基础设施 / 底层架构）↳ *structural*
  - *托福延伸钩子*：restructure（重组架构）、superstructure（上层建筑）

- [ ] **#009 `tact / tag / ting` = 接触 / 完整未碰 (touch)**
  - con- (共同) + tact → **contact**（接触 / 联系）↳ *tactful (得体的)*
  - in- (未) + tact → **intact**（完好无损的）↳ *intactness*
  - in- (未) + tegr + -ate → **integrate**（整合 / 一体化）↳ *integrity (完整性/正直), integral*
  - con- (共同) + ting + -ency → **contingency**（突发事件 / 偶然接触）↳ *contingent (依情况而定的)*
  - *托福延伸钩子*：tangible（有形的/可感知的）、contagious（有传染性的）

- [ ] **#010 `sect / seg` = 切割 / 分段 (cut, divide)**
  - sect + -ion → **section**（部分 / 章节 / 切片）↳ *sector (部门/扇区)*
  - inter- (交叉) + sect → **intersect**（相交 / 交叉）↳ *intersection (十字路口/交集)*
  - seg + -ment → **segment**（片段 / 细分市场）↳ *segmentation (分词/切分)*
  - in- (向内) + sect → **insect**（昆虫(身体分节)）↳ *dissect*
  - *托福延伸钩子*：dissect（解剖/深入剖析）、bisect（平分）

- [ ] **#037 `solv / solut` = 解开 / 松开 / 溶解 (loosen)**
  - solv + -e → **solve**（解决 / 求解）↳ *solution, soluble*
  - re- (彻底) + solv → **resolve**（解决 / 决心 / 解析）↳ *resolution (分辨率/决议)*
  - dis- (散开) + solv → **dissolve**（溶解 / 解散）↳ *dissolution*
  - ab- (完全解脱限制) + solut → **absolute**（绝对的 / 完全的）↳ *absolutely*
  - *托福延伸钩子*：solvent（有偿付能力的/溶剂）、insolvent（破产无力偿债的）

- [ ] **#038 `clud / clus / claus` = 关闭 / 圈定 (close, shut)**
  - in- (向内) + clud → **include**（包含 / 列入）↳ *inclusion, inclusive*
  - ex- (向外) + clud → **exclude**（排除 / 排斥）↳ *exclusion, exclusive (独家的)*
  - con- (全部关口) + clud → **conclude**（推断出 / 结束）↳ *conclusion, conclusive*
  - dis- (打开) + clos → **disclose**（揭露 / 披露信息）↳ *disclosure, clause (条款)*
  - *托福延伸钩子*：preclude（排除/预先阻止）、seclude（使隔绝/隐居）

- [ ] **#091 `par / pair` = 准备 / 安排就绪 (prepare, arrange)**
  - pre- (预先) + par → **prepare**（准备 / 预备）↳ *preparation*
  - re- (重新整好) + pair → **repair**（修理 / 修补）↳ *irreparable*
  - se- (分开排布) + par → **separate**（分离 / 独立的）↳ *separation*
  - ap- (成套备齐) + parat → **apparatus**（仪器设备 / 机构体系）↳ *compare*
  - *托福延伸钩子*：disparate（截然不同的/异质的）

- [ ] **#095 `form` = 形状 / 塑造 / 格式 (shape, form)**
  - trans- (跨态) + form → **transform**（转换 / 彻底改变）↳ *transformation (Transformer)*
  - con- (共同合模) + form → **conform**（遵守 / 顺应(conform to)）↳ *conformity*
  - per- (彻底完成) + form → **perform**（执行 / 表现 / 性能）↳ *performance*
  - re- (重塑) + form → **reform**（改革 / 改良）↳ *inform, formula (公式), uniform*
  - *托福延伸钩子*：deform（使变形）、formative（形成期的/塑造性的）

- [ ] **#096 `fin` = 界限 / 终结 (end, boundary)**
  - de- (划出边界) + fin → **define**（定义 / 界定）↳ *definition, definite (明确的)*
  - con- (圈在界内) + fin → **confine**（限制 / 局限于(be confined to)）↳ *confinement*
  - in- (无界) + fin + -ite → **infinite**（无限的 / 无穷的）↳ *finite (有限状态机)*
  - re- (提纯到极致) + fin → **refine**（精炼 / 微调改进）↳ *refinement, finance (结清款项/金融)*
  - *托福延伸钩子*：affinity（亲和力/密切关系）、definitive（决定性的/最权威的）

- [ ] **#100 `mod` = 尺度 / 方式 / 调节 (measure, manner)**
  - mod + -ify → **modify**（修改 / 修饰调整）↳ *modification*
  - mod + -erate → **moderate**（适度的 / 温和的 / 节制）↳ *moderation*
  - ac- + com- + mod + -ate → **accommodate**（容纳 / 适应迁就 / 提供住宿）↳ *accommodation*
  - mod + -est → **modest**（谦虚的 / 适度不大的(涨幅)）↳ *mode, model, module (模块)*
  - *托福延伸钩子*：commodity（大宗商品/日用品）、modulate（调制/调节）

- [ ] **#103 `lim / limin` = 门槛 / 界限 (threshold, limit)**
  - lim + -it → **limit**（限制 / 极限）↳ *limitation, unlimited*
  - e- (跨出门槛赶走) + limin → **eliminate**（消除 / 淘汰 / 剔除）↳ *elimination*
  - pre- (入门槛前) + limin → **preliminary**（初步的 / 预备的）↳ *preliminaries*
  - *托福延伸钩子*：subliminal（潜意识的/阈下的）、delimit（定界）

- [ ] **#106 `norm` = 木工矩尺 / 规范 (carpenter's square, rule)**
  - norm + -al → **normal**（正常的 / 正态的）↳ *normalize (标准化/归一化)*
  - ab- (偏离) + norm + -al → **abnormal**（反常的 / 变态的）↳ *abnormality*
  - e- (超出常规) + norm + -ous → **enormous**（巨大的 / 庞大的）↳ *norm (社会规范)*
  - *托福延伸钩子*：normative（规范性的，对比 empirical 实证的）

- [ ] **#107 `oper` = 工作 / 运作 (work)**
  - oper + -ate → **operate**（操作 / 运转 / 动手术）↳ *operation, operational*
  - co- (共同) + oper + -ate → **cooperate**（合作 / 协作）↳ *cooperation, cooperative*
  - oper + -ator → **operator**（算子 / 操作员 / 运营商）↳ *opera*
  - *托福延伸钩子*：interoperable（可互操作的）

### Ch02｜规则、组织与权力博弈（A轨·本命高能区 · 共 12 棵核心词根树）
> **场景语境锚点**：组织社会学、政校企协同流程、合规风控与博弈规则

- [ ] **#002 `pel / puls` = 推 / 驱使 (drive, push)**
  - com- (强) + pel → **compel**（强迫 / 迫使）↳ *compelling (令人信服的)*
  - pro- (向前) + pel → **propel**（推进 / 驱使）↳ *propulsion*
  - ex- (向外) + pel → **expel**（驱逐 / 开除）↳ *expulsion*
  - re- (向后) + pel → **repel**（击退 / 排斥）↳ *repulsive*
  - im- (向内) + puls → **impulse**（冲动 / 脉冲）↳ *impulsive*
  - *托福延伸钩子*：dispel（驱散疑虑）、compulsory（强制性的/必修的）

- [ ] **#007 `strain / strict / string` = 拉紧 / 约束 (tighten, bind)**
  - re- (向后) + strain → **restrain**（克制 / 抑制）↳ *restraint (约束条件)*
  - con- (共同) + strain → **constrain**（限制 / 强迫）↳ *constraint (系统约束)*
  - strict + -ly → **strict**（严格的 / 严密的）↳ *strictly*
  - re- (回) + strict → **restrict**（限制 / 限定）↳ *restriction, restrictive*
  - dis- (拉开) + trict → **district**（辖区 / 区域）↳ *strain (张力/拉伤)*
  - *托福延伸钩子*：stringent（严苛的/银根紧缩的）、constrict（收缩/压缩）

- [ ] **#081 `sist / sta / stit / stat` = 站立 / 设立 (stand)**
  - per- (始终) + sist → **persist**（持续存在 / 坚持）↳ *persistent, persistence*
  - con- (共同站一起) + sist → **consist**（由…组成(consist of) / 一致）↳ *consistent (一致的/稳定的)*
  - re- (反抗站住) + sist → **resist**（抵制 / 抗拒）↳ *resistance*
  - in- (站在上面设立) + stit → **institute**（建立 / 学院研究所）↳ *institution (制度/机构), constitute*
  - stat + -us → **status**（状态 / 地位）↳ *stable, stability, obstacle (障碍)*
  - *托福延伸钩子*：substantiate（用证据证实）、statute（成文法令）

- [ ] **#082 `pos / pon` = 放置 / 摆设 (put, place)**
  - im- (放在上面) + pos → **impose**（强加 / 征税）↳ *imposition*
  - com- (放到一起) + pos → **compose**（组成 / 创作 / 使镇静）↳ *component (组件), composite*
  - ex- (摆到外面) + pos → **expose**（暴露 / 揭露 / 使接触）↳ *exposure*
  - pro- (向前摆出) + pos → **propose**（提议 / 提出）↳ *proposal, purpose*
  - post- (往后放) + pon → **postpone**（推迟 / 延后）↳ *opponent (对手)*
  - *托福延伸钩子*：juxtapose（并列放置对比）、predispose（使预先偏向/易患）

- [ ] **#084 `mit / miss` = 发送 / 放出 (send, let go)**
  - sub- (在下呈送) + mit → **submit**（提交 / 服从）↳ *submission*
  - trans- (跨端送) + mit → **transmit**（传输 / 传播）↳ *transmission*
  - e- (向外发出) + mit → **emit**（排放 / 发射信号）↳ *emission*
  - per- (贯穿放行) + mit → **permit**（允许 / 许可证）↳ *permission, commit (投入/提交)*
  - dis- (打发走) + miss → **dismiss**（解散 / 驳回 / 不予理会）↳ *mission, omit (省略/遗漏)*
  - *托福延伸钩子*：intermittent（间歇性的/断断续续的）、remit（汇款/职权范围）

- [ ] **#105 `ord / ordin` = 秩序 / 行列 (order, rank)**
  - ordin + -ary → **ordinary**（普通的 / 平常的）↳ *extraordinary (非凡的)*
  - co- (共同排齐) + ordin → **coordinate**（协调 / 坐标）↳ *coordination*
  - sub- (下级序列) + ordin → **subordinate**（下级的 / 从属的）↳ *order, orderly*
  - *托福延伸钩子*：inordinate（过度的/超出常规的）

- [ ] **#110 `jur / jus / jud` = 法律 / 正直 / 裁决 (law, right, judge)**
  - jus + -tify → **justify**（证明…正当合理）↳ *justification, justifiable*
  - ad- (校准到正) + jus → **adjust**（微调 / 适应）↳ *adjustment, justice*
  - pre- (预先判) + jud → **prejudice**（偏见 / 损害）↳ *judicial (司法的), judge*
  - jur + -y → **jury**（陪审团）↳ *injure (伤害权利/身体)*
  - *托福延伸钩子*：jurisdiction（司法管辖权/权限范围）、adjudicate（裁定）

- [ ] **#111 `reg / rect` = 拉直 / 统治 / 规则 (straight, rule)**
  - reg + -ulate → **regulate**（调节 / 控制 / 监管）↳ *regulation, regulator (调节器)*
  - reg + -ular → **regular**（规则的 / 定期的）↳ *irregular, regime (政权/管理体制)*
  - di- (引向正路) + rect → **direct**（直接的 / 指导 / 导演）↳ *direction, directory (目录)*
  - cor- (彻底拉直) + rect → **correct**（正确的 / 纠正）↳ *rectify (矫正/整流), erect*
  - *托福延伸钩子*：regiment（严格管制）、rectitude（正直）

- [ ] **#112 `leg / legis` = 法律 / 委派 (law, send as deputy)**
  - leg + -al → **legal**（合法的 / 法律的）↳ *illegal*
  - leg + -itimate → **legitimate**（合法正当的 / 合情理的）↳ *legitimacy (合法性/正统性)*
  - legis + -late → **legislate**（立法）↳ *legislation (法规), legislature*
  - privi- (私人) + leg → **privilege**（特权 / 荣幸）↳ *delegate (委派代表/代理)*
  - *托福延伸钩子*：allegation（无证据指控，源于 allegare）、legacy（遗产/遗留系统）

- [ ] **#118 `mand / mend` = 命令 / 托付 (order, entrust)**
  - de- (强硬索要) + mand → **demand**（需求 / 要求）↳ *demanding (高要求的/费力的)*
  - com- (共同发令) + mand → **command**（命令 / 掌握(command of English)）↳ *commander*
  - mand + -ate → **mandate**（授权 / 强制指令）↳ *mandatory (强制性的)*
  - re- + com- + mend → **recommend**（推荐 / 建议）↳ *recommendation, commend (表扬)*
  - *托福延伸钩子*：countermand（撤回命令）、remand（遣返候审）

- [ ] **#119 `dom / domin` = 屋顶 / 家 / 支配统治 (house, master)**
  - domin + -ate → **dominate**（主导 / 支配 / 占优势）↳ *dominant, dominance*
  - pre- (在先) + domin → **predominant**（占主导地位的 / 显著的）↳ *predominantly*
  - dom + -estic → **domestic**（国内的 / 家庭的）↳ *domain (领域/域名), kingdom*
  - *托福延伸钩子*：indomitable（不屈不挠的）

- [ ] **#121 `pol / polit` = 城邦 / 治理 (city-state)**
  - polic + -y → **policy**（政策 / 方针 / 保险单）↳ *policymaker*
  - polit + -ics → **politics**（政治 / 权术关系）↳ *political, politician*
  - metro- (母) + polit → **metropolitan**（大都市的）↳ *metropolis*
  - *托福延伸钩子*：cosmopolitan（世界性的/见多识广的）、geopolitics（地缘政治）

### Ch03｜感知、认知与情绪缓冲（A轨·本命高能区 · 共 12 棵核心词根树）
> **场景语境锚点**：认知工效学、注意力带宽管理、心理韧性与自我觉察

- [ ] **#041 `spec / spic / spect` = 看 / 审视 (look, see)**
  - in- (向内) + spect → **inspect**（检查 / 审视）↳ *inspection, inspector*
  - pro- (向前) + spect → **prospect**（前景 / 预期）↳ *prospective*
  - per- (穿透) + spect → **perspective**（视角 / 透视法）↳ *aspect (方面/外观)*
  - su- (在下面斜看) + spect → **suspect**（怀疑 / 嫌疑人）↳ *suspicion, suspicious*
  - spec + -ific → **specific**（具体的 / 特定的）↳ *specify, specification (规格)*
  - *托福延伸钩子*：conspicuous（显眼的）、retrospect（回顾 in retrospect）

- [ ] **#042 `vis / vid` = 看见 / 显现 (see)**
  - e- (向外) + vid + -ent → **evident**（明显的 / 明白的）↳ *evidence (证据)*
  - pro- (预先看) + vid → **provide**（提供 / 供应）↳ *provision (条款/供应)*
  - super- (在上) + vis → **supervise**（监督 / 指导）↳ *supervisor, vision (视野/愿景)*
  - re- (再看) + vis → **revise**（修订 / 修正）↳ *revision*
  - vis + -ual → **visual**（视觉的 / 可视化的）↳ *visualize, visible*
  - *托福延伸钩子*：envision（设想/展望）、improvise（即兴创作/临时凑合）

- [ ] **#043 `aud / audit` = 听 / 聆听 (hear)**
  - aud + -ience → **audience**（听众 / 受众）↳ *audio (音频)*
  - aud + -it → **audit**（审计 / 旁听）↳ *auditor, auditorium (礼堂)*
  - aud + -ible → **audible**（听得见的）↳ *inaudible*
  - *托福延伸钩子*：auditory（听觉的）、audit trail（审计追踪链）

- [ ] **#044 `sens / sent` = 感觉 / 意识 (feel, sense)**
  - sens + -ible → **sensible**（明智的 / 合情理的）↳ *sensitive (敏感的)*
  - con- (共同) + sent → **consent**（同意 / 准许）↳ *consensus (共识)*
  - re- (反感) + sent → **resent**（愤恨 / 怨恨）↳ *resentment*
  - scent / sent + -iment → **sentiment**（情绪倾向 / 观点）↳ *sentimental, sensor (传感器)*
  - *托福延伸钩子*：dissent（异议/持不同意见）、sensitize（使敏感/激化）

- [ ] **#046 `mir / marv` = 惊奇 / 凝视 (wonder, look)**
  - ad- (向) + mir → **admire**（钦佩 / 赞赏）↳ *admirable, admiration*
  - mir + -acle → **miracle**（奇迹）↳ *miraculous*
  - mir + -ror → **mirror**（镜子 / 映射反映）↳ *marvel (惊叹/奇迹), marvelous*
  - *托福延伸钩子*：mirage（海市蜃楼/妄想）

- [ ] **#047 `mon / monit` = 提醒 / 警告 (warn, remind)**
  - monit + -or → **monitor**（监控 / 显示器 / 班长）↳ *monitoring*
  - monu + -ment → **monument**（纪念碑 / 丰碑）↳ *monumental (意义重大的)*
  - sum- (暗中) + mon → **summon**（召唤 / 传唤 / 鼓起(勇气)）↳ *summons*
  - *托福延伸钩子*：admonish（告诫/训诫）、premonition（预感/征兆）

- [ ] **#051 `path / pass / pati` = 感受 / 承受 (feel, suffer)**
  - sym- (共同) + path + -y → **sympathy**（同情 / 赞同）↳ *sympathetic*
  - em- (代入) + path + -y → **empathy**（共情 / 同理心）↳ *empathetic*
  - pass + -ion → **passion**（激情 / 酷爱）↳ *passionate, passive (被动的)*
  - pati + -ent → **patient**（耐心的 / 病人）↳ *patience, compatible (兼容的)*
  - *托福延伸钩子*：apathy（冷漠/无动于衷）、antipathy（反感/厌恶）

- [ ] **#052 `spir` = 呼吸 / 精神 (breathe)**
  - in- (吹入) + spir → **inspire**（启发 / 鼓舞）↳ *inspiration*
  - a- (向往) + spir → **aspire**（渴望 / 立志(aspire to)）↳ *aspiration*
  - ex- (呼出断气) + spir → **expire**（到期 / 失效 / 呼气）↳ *expiration*
  - con- (同呼吸密谋) + spir → **conspire**（合谋 / 密谋）↳ *conspiracy (阴谋)*
  - *托福延伸钩子*：perspire（出汗）、respiration（呼吸作用）

- [ ] **#053 `anim` = 生命气息 / 心智 (breath, mind)**
  - anim + -al → **animal**（动物）↳ *animate (使有生气/动画)*
  - un- (一) + anim + -ous → **unanimous**（全体一致的）↳ *unanimously*
  - *托福延伸钩子*：animosity（敌意/仇恨）、magnanimous（宽宏大量的）

- [ ] **#054 `cap / cept / ceive / cip` = 抓 / 拿 / 容纳 (take, hold)**
  - ac- (向) + cept → **accept**（接受 / 认可）↳ *acceptable, acceptance*
  - con- (共同抓) + cept → **concept**（概念 / 观念）↳ *conceive (构想/怀孕)*
  - per- (全部抓知) + ceiv → **perceive**（感知 / 察觉 / 认为）↳ *perception*
  - anti- (先) + cip + -ate → **anticipate**（预期 / 预料）↳ *anticipation*
  - cap + -ture → **capture**（捕获 / 采集 / 夺取）↳ *capacity (容量/能力), capable*
  - *托福延伸钩子*：susceptible（易受影响的 be susceptible to）、inception（开端）

- [ ] **#055 `cogn / gnos` = 知道 / 认知 (know)**
  - re- (再次) + cogn + -ize → **recognize**（认出 / 承认 / 识别）↳ *recognition*
  - cogn + -itive → **cognitive**（认知的）↳ *cognition (认知科学)*
  - i- (不) + gnor + -e → **ignore**（忽视 / 不理睬）↳ *ignorance, ignorant*
  - dia- (穿过) + gnos → **diagnose**（诊断(问题/疾病)）↳ *diagnosis, diagnostic*
  - *托福延伸钩子*：incognito（隐姓埋名的/无痕模式）、prognosis（预后/预测）

- [ ] **#058 `mem / memor` = 记忆 / 留心 (remember, mindful)**
  - memor + -y → **memory**（记忆 / 内存）↳ *memorize*
  - memor + -ial → **memorial**（纪念碑 / 纪念的）↳ *memo (备忘录)*
  - com- (共同) + memor + -ate → **commemorate**（纪念 / 庆祝）↳ *commemoration*
  - *托福延伸钩子*：immemorial（远古不可考的）、memento（纪念品）

### Ch04｜观点、言语与逻辑交锋（B轨·学术论证区 · 共 12 棵核心词根树）
> **场景语境锚点**：学术阅读立场判断、苏格拉底诘问、提案答辩与论证拆解

- [ ] **#048 `clar` = 清楚 / 明亮 (clear, bright)**
  - clar + -ify → **clarify**（澄清 / 阐明）↳ *clarification, clarity (清晰度)*
  - de- (彻底) + clar → **declare**（宣布 / 声明(变量)）↳ *declaration*
  - *托福延伸钩子*：clarion（清脆响亮的）

- [ ] **#068 `dict / dic` = 说 / 宣示 / 断言 (say, declare)**
  - pre- (预先) + dict → **predict**（预测 / 预言）↳ *prediction, predictable*
  - contra- (反) + dict → **contradict**（反驳 / 与…相矛盾）↳ *contradiction*
  - in- (指出) + dic + -ate → **indicate**（表明 / 指示 / 象征）↳ *indication, indicator (指标)*
  - dict + -ate → **dictate**（口述 / 支配 / 决定）↳ *dictator, dictionary*
  - de- (庄严宣告) + dic → **dedicate**（致力于 / 献身(dedicate to)）↳ *dedicated*
  - *托福延伸钩子*：verdict（裁决/定论）、indict（起诉/控告，c不发音）

- [ ] **#069 `scrib / script` = 写 / 记录 (write)**
  - de- (写下) + scrib → **describe**（描述 / 刻画）↳ *description, descriptive*
  - sub- (在下面签字) + scrib → **subscribe**（订阅 / 赞同(subscribe to)）↳ *subscription*
  - pre- (预先开方) + scrib → **prescribe**（开处方 / 规定指导）↳ *prescription*
  - manu- (手) + script → **manuscript**（手稿 / 原稿）↳ *script (脚本), transcript (转录稿)*
  - *托福延伸钩子*：ascribe（把…归因于 ascribe A to B）、circumscribe（限制边界）

- [ ] **#070 `voc / vok` = 呼唤 / 声音 (call, voice)**
  - ad- (向…呼吁) + voc → **advocate**（倡导 / 拥护者）↳ *advocacy*
  - pro- (向前招惹) + vok → **provoke**（激怒 / 挑起 / 引发）↳ *provocative*
  - e- (唤出) + vok → **evoke**（唤起(记忆/共鸣)）↳ *invoke (调用函数/援引法规)*
  - voc + -al → **vocal**（发声的 / 直言不讳的）↳ *vocabulary, vocation (职业使命)*
  - *托福延伸钩子*：revoke（吊销/撤回权限）、equivocal（模棱两可的）

- [ ] **#071 `log / locu / loqu` = 说话 / 言辞 / 推理 (speak, word, logic)**
  - dia- (双向) + log → **dialogue**（对话 / 交流）↳ *catalog (目录)*
  - apo- (辩解) + log + -y → **apology**（道歉 / 辩护）↳ *apologize*
  - log + -ic → **logic**（逻辑 / 推理）↳ *logical, analogy (类比)*
  - e- (出众) + loqu + -ent → **eloquent**（雄辩的 / 有说服力的）↳ *eloquence*
  - *托福延伸钩子*：colloquial（口语的/通俗的）、monologue（独白）

- [ ] **#072 `clam / claim` = 呼喊 / 声称 (cry out, shout)**
  - claim → **claim**（声称 / 索赔 / 认领）↳ *disclaim (免责声明 disclaimer)*
  - ex- (出) + claim → **exclaim**（惊叫 / 大声疾呼）↳ *exclamation*
  - pro- (向前) + claim → **proclaim**（正式宣告 / 表明）↳ *proclamation*
  - ac- (向…欢呼) + claim → **acclaim**（高度赞誉 / 喝彩）↳ *acclaimed*
  - *托福延伸钩子*：reclaim（收回权利/开垦）、clamor（喧哗/强烈要求）

- [ ] **#073 `fa / fess` = 说 / 表白 / 传扬 (speak)**
  - con- (全部说出) + fess → **confess**（坦白 / 承认）↳ *confession*
  - pro- (公开宣称) + fess → **profess**（公开表明 / 声称）↳ *profession (职业), professor*
  - fam + -e → **fame**（名声 / 声望）↳ *famous, infamous (声名狼藉的)*
  - *托福延伸钩子*：affable（和蔼可亲的/易交谈的）、ineffable（妙不可言的）

- [ ] **#074 `nounc / nunci` = 报告 / 宣布 (report, announce)**
  - an- (向) + nounc → **announce**（宣布 / 通告）↳ *announcement*
  - pro- (向前发声) + nounc → **pronounce**（发音 / 正式宣判）↳ *pronunciation, pronounced (显著的)*
  - de- (向下斥责) + nounc → **denounce**（公开谴责 / 痛斥）↳ *renounce (正式放弃权利)*
  - *托福延伸钩子*：enunciate（清晰发音/明确阐述）

- [ ] **#075 `quest / quir / quis / quer` = 询问 / 寻求 (seek, ask)**
  - ac- (向) + quir → **acquire**（习得 / 获得 / 收购）↳ *acquisition*
  - re- (反复) + quir → **require**（需要 / 规定要求）↳ *requirement*
  - in- (深入) + quir → **inquire / enquire**（询问 / 调查）↳ *inquiry*
  - re- + quest → **request**（请求 / 申请）↳ *question, query (查询)*
  - con- (彻底拿下) + quer → **conquer**（征服 / 攻克）↳ *conquest*
  - *托福延伸钩子*：exquisite（精致细腻的）、prerequisite（先决条件）

- [ ] **#076 `test` = 见证 / 证实 (witness)**
  - test + -ify → **testify**（作证 / 证实）↳ *testimony (证词/证明)*
  - pro- (公开上前) + test → **protest**（抗议 / 反对）↳ *protester*
  - con- (共同比试) + test → **contest**（竞赛 / 争辩质疑）↳ *contestant*
  - *托福延伸钩子*：attest（证实 attest to）、detest（憎恶/嫌弃）

- [ ] **#079 `spond / spons` = 郑重承诺 / 回应 (pledge, answer)**
  - re- (回) + spond → **respond**（回应 / 响应）↳ *response, responsive*
  - re- + spons + -ible → **responsible**（负责的 / 导致…的）↳ *responsibility*
  - cor- (相互) + respond → **correspond**（对应 / 一致 / 通信）↳ *correspondence*
  - spons + -or → **sponsor**（赞助商 / 发起主办）↳ *spontaneous (自发的)*
  - *托福延伸钩子*：despondent（沮丧泄气的）、espouse（拥护/支持理念）

- [ ] **#080 `rog` = 要求 / 询问 (ask, demand)**
  - ar- (无礼索取) + rog → **arrogant**（傲慢自大的）↳ *arrogance*
  - inter- (在中间审问) + rog → **interrogate**（审问 / 质询）↳ *interrogation*
  - *托福延伸钩子*：prerogative（特权/专属权利）、derogatory（贬损的）

### Ch05｜因果、演化与动态趋势（B轨·学术论证区 · 共 12 棵核心词根树）
> **场景语境锚点**：因果推断、数据波动曲线、技术演进范式与长周期复利

- [ ] **#001 `tract` = 拉 / 拖 (pull, draw)**
  - at- (向) + tract → **attract**（吸引）↳ *attractive, attraction*
  - ex- (向外) + tract → **extract**（提取 / 萃取）↳ *extraction*
  - con- (共同/收紧) + tract → **contract**（合同 / 收缩）↳ *contractor*
  - dis- (分开) + tract → **distract**（分散注意力）↳ *distraction*
  - abs- (离开) + tract → **abstract**（抽象的 / 摘要）↳ *abstraction*
  - sub- (向下) + tract → **subtract**（减去）↳ *subtraction*
  - *托福延伸钩子*：retract（撤回）、intractable（棘手的/难驾驭的）

- [ ] **#013 `scend / scal` = 攀爬 / 升降 (climb, scale)**
  - a- (向上) + scend → **ascend**（上升 / 攀登）↳ *ascension*
  - de- (向下) + scend → **descend**（下降 / 传下）↳ *descendant (后代), descent*
  - trans- (超越) + scend → **transcend**（超越(界限/经验)）↳ *transcendent*
  - e- + scal + -ate → **escalate**（逐步升级 / 恶化）↳ *scale (刻度/规模)*
  - *托福延伸钩子*：condescend（屈尊/居高临下对待）、escalation（事态升级）

- [ ] **#014 `sal / sult / sil` = 跳跃 / 弹回 (leap, jump)**
  - re- (回) + sult → **result**（结果 / 导致(跳出)）↳ *resultant*
  - in- (踩上) + sult → **insult**（侮辱 / 冒犯）↳ *insulting*
  - as- (向) + sault → **assault**（攻击 / 袭击）↳ *assail*
  - re- (回) + sil + -ient → **resilient**（有弹性的 / 抗压快恢复的）↳ *resilience (心理/系统韧性)*
  - *托福延伸钩子*：exult（欢欣鼓舞）、desultory（散漫无章的/跳跃的）

- [ ] **#016 `duct / duc` = 引导 / 牵引 (lead)**
  - pro- (向前) + duc → **produce**（生产 / 产出）↳ *productive, productivity*
  - re- (向后) + duc → **reduce**（减少 / 降维）↳ *reduction*
  - con- (共同) + duct → **conduct**（执行 / 传导 / 行为）↳ *conductor, semiconductor*
  - in- (向内) + duc → **induce**（诱导 / 引起 / 归纳）↳ *induction*
  - de- (向下) + duc → **deduce**（推演 / 演绎）↳ *deduction, deduct (扣除)*
  - *托福延伸钩子*：conducive（有助于…的 be conducive to）、abduct（诱拐/绑架）

- [ ] **#017 `vert / vers` = 旋转 / 转向 (turn)**
  - con- (共同) + vert → **convert**（转换 / 改造）↳ *conversion*
  - re- (回) + vers → **reverse**（逆转 / 相反的）↳ *reversible*
  - di- (分开) + vers → **diverse**（多样的 / 不同的）↳ *diversity, divert (转移)*
  - ad- (逆向) + vers → **adverse**（不利的 / 逆向的）↳ *adversity (逆境)*
  - contro- (相对) + vers → **controversy**（争议 / 论战）↳ *controversial*
  - *托福延伸钩子*：avert（避免/转移危机）、inadvertent（无心的/疏忽的）

- [ ] **#020 `cur / curs` = 跑 / 发生 / 流 (run)**
  - oc- (迎面) + cur → **occur**（发生 / 浮现）↳ *occurrence*
  - cur + -rent → **current**（当前的 / 水流电流）↳ *currency (货币/流通)*
  - in- (向内) + cur → **incur**（招致 / 蒙受(损失/债务)）↳ *incurable (另源于 cura=照料)*
  - re- (再次) + cur → **recur**（复发 / 循环出现）↳ *recurrent, recursion (递归)*
  - ex- (向外) + curs → **excursion**（短途远足 / 偏离）↳ *cursor (光标)*
  - *托福延伸钩子*：precursor（先驱/前兆）、concur（同时发生/赞同）

- [ ] **#021 `ced / ceed / cess` = 走 / 行进 / 让步 (go, yield)**
  - pro- (向前) + ceed → **proceed**（继续进行 / 着手）↳ *procedure (程序/步骤), process*
  - ex- (超出) + ceed → **exceed**（超过 / 胜过）↳ *excess, excessive (过度的)*
  - pre- (在前) + ced → **precede**（先于 / 在…之前）↳ *unprecedented (史无前例的)*
  - ac- (朝向) + cess → **access**（通道 / 访问权限）↳ *accessible*
  - con- (退让) + ced → **concede**（承认 / 让步）↳ *concession*
  - *托福延伸钩子*：recede（退去/衰退 recession）、incessant（永不停息的）

- [ ] **#022 `grad / gress` = 步 / 走 / 等级 (step, go)**
  - pro- (向前) + gress → **progress**（进步 / 进展）↳ *progressive*
  - ag- (朝向) + gress → **aggressive**（激进的 / 有侵略性的）↳ *aggression*
  - grad + -ual → **gradual**（逐渐的 / 渐进的）↳ *up/downgrade (升级/降级)*
  - con- (共同) + gress → **congress**（代表大会 / 国会）↳ *congressional*
  - de- (向下) + grad → **degrade**（降级 / 退化 / 贬低）↳ *degradation*
  - *托福延伸钩子*：digress（离题/跑题）、retrograde（倒退的）

- [ ] **#026 `flu / flux` = 流动 / 涌动 (flow)**
  - in- (向内) + flu + -ence → **influence**（影响 / 势力）↳ *influential*
  - flu + -ent → **fluent**（流利的 / 流畅的）↳ *fluency, fluid (流体/可变的)*
  - fluct + -uate → **fluctuate**（波动 / 起伏）↳ *fluctuation*
  - af- (不断流向) + flu → **affluent**（富裕的 / 丰富的）↳ *affluence*
  - *托福延伸钩子*：influx（涌入）、superfluous（多余的/过剩的）

- [ ] **#030 `volv / volut` = 滚动 / 卷绕 (roll, turn)**
  - in- (卷入) + volv → **involve**（涉及 / 包含 / 使参与）↳ *involvement*
  - e- (向外展) + volv → **evolve**（演化 / 进化）↳ *evolution, evolutionary*
  - re- (回转) + volv → **revolve**（围绕…旋转）↳ *revolution (革命/旋转)*
  - vol + -ume → **volume**（卷册 / 体积 / 音量）↳ *voluminous*
  - *托福延伸钩子*：convoluted（盘绕复杂的/费解的）、devolve（下放权力/退化）

- [ ] **#083 `fer` = 携带 / 承受 / 产出 (carry, bear)**
  - re- (带回) + fer → **refer**（提及 / 参考 / 指向）↳ *reference*
  - in- (带入结论) + fer → **infer**（推断 / 推论）↳ *inference (模型推理)*
  - con- (共同商议/授予) + fer → **confer**（商讨 / 授予学位）↳ *conference*
  - trans- (跨处带) + fer → **transfer**（转移 / 迁移学习）↳ *fertile (肥沃的/多产的)*
  - indif- (无差别) + fer → **indifferent**（冷漠的 / 无关紧要的）↳ *differ, prefer, suffer*
  - *托福延伸钩子*：proliferate（激增/扩散）、deference（敬重/顺从）

- [ ] **#086 `tend / tens / tent` = 伸展 / 趋向 (stretch, strive)**
  - tend → **tend**（倾向于(tend to) / 照料）↳ *tendency (趋势)*
  - ex- (向外伸) + tend → **extend**（延伸 / 扩展 / 延期）↳ *extension, extensive (广泛的)*
  - in- (内心伸向) + tend → **intend**（打算 / 旨在）↳ *intention, intense (强烈的), tension*
  - at- (把心思伸向) + tend → **attend**（出席 / 照料 / 专心(attend to)）↳ *attention*
  - con- (伸手争夺/主张) + tend → **contend**（声称主张 / 竞争）↳ *contention*
  - *托福延伸钩子*：ostensible（表面上的/宣称的）、distend（膨胀）

### Ch06｜判断、度量与真伪核验（B轨·学术论证区 · 共 12 棵核心词根树）
> **场景语境锚点**：数据治理审计、置信度评估、抽样检验与指标设计

- [ ] **#045 `pha / phen / fan` = 显现 / 展示 (show, appear)**
  - em- (加强) + phas + -ize → **emphasize**（强调 / 着重）↳ *emphasis*
  - phen + -omenon → **phenomenon**（现象 / 非凡事物）↳ *phenomenal*
  - phas + -e → **phase**（阶段 / 相位）↳ *phase out (逐步淘汰)*
  - fan + -tasy → **fantasy**（幻想 / 想象）↳ *fancy (花哨的/喜爱)*
  - *托福延伸钩子*：epiphany（顿悟）、phantom（幻影/幽灵覆盖率）

- [ ] **#056 `cred` = 相信 / 信任 (believe, trust)**
  - cred + -it → **credit**（信用 / 学分 / 归功于）↳ *credible (可信的)*
  - in- (不) + cred + -ible → **incredible**（难以置信的 / 极好的）↳ *incredulous (怀疑的)*
  - cred + -ential → **credential**（凭证 / 资历证书）↳ *creed (信条)*
  - *托福延伸钩子*：accredit（官方认证/授权）、discredit（败坏名声/质疑）

- [ ] **#057 `sci` = 知晓 / 意识 (know)**
  - con- (共同知) + sci + -ous → **conscious**（有意识的 / 察觉到的）↳ *consciousness, unconscious*
  - con- + sci + -ence → **conscience**（良知 / 良心）↳ *conscientious (认真尽责的)*
  - sci + -ence → **science**（科学）↳ *scientific*
  - *托福延伸钩子*：omniscient（全知的）、prescient（有先见之明的）

- [ ] **#059 `not` = 标记 / 注意 (mark, note)**
  - not + -ice → **notice**（注意 / 通知）↳ *noticeable*
  - not + -ify → **notify**（正式通知 / 通报）↳ *notification*
  - not + -ion → **notion**（概念 / 观念 / 想法）↳ *notable (值得注意的/显著的)*
  - de- (指明) + not → **denote**（表示 / 意味着(符号指代)）↳ *annotate (注释/标注数据)*
  - *托福延伸钩子*：connotation（言外之意/内涵）、notorious（臭名昭著的）

- [ ] **#060 `put` = 思考 / 计算 / 归结 (think, reckon)**
  - com- (共同) + put → **compute**（计算 / 估算）↳ *computer, computation*
  - dis- (各执一词) + put → **dispute**（争端 / 反驳 / 质疑）↳ *indisputable*
  - re- (反复思量) + put → **reputation**（声誉 / 名声）↳ *reputable*
  - *托福延伸钩子*：impute（归咎于）、putative（公认的/推定的）

- [ ] **#061 `rat / reas` = 计算 / 定量 / 理性 (reckon, reason)**
  - rat + -io → **ratio**（比率 / 比例）↳ *ration (定量配给)*
  - rat + -ional → **rational**（理性的 / 合理的）↳ *irrational, rationale (基本原理)*
  - rat + -e → **rate**（速率 / 比率 / 评估等级）↳ *overrate, underrate*
  - *托福延伸钩子*：ratify（正式批准条约）、commensurate（相称的）

- [ ] **#062 `cert / cern / cret` = 筛分 / 辨别 / 确信 (sift, distinguish)**
  - cert + -ain → **certain**（确定的 / 某些）↳ *certainty, ascertain (查明)*
  - con- (共同关联) + cern → **concern**（涉及 / 担忧 / 关切）↳ *concerning*
  - dis- (分开看清) + cern → **discern**（辨别 / 洞察）↳ *discernible*
  - se- (分开藏) + cret → **secret**（秘密 / 机密）↳ *discrete (离散的)*
  - *托福延伸钩子*：discreet（言行谨慎的，注意区分 discrete 离散的）、certify（核证）

- [ ] **#077 `sign` = 标记 / 签署 (mark, seal)**
  - sign + -al → **signal**（信号 / 发信号预示）↳ *signature (签名)*
  - as- (指定给) + sign → **assign**（分配 / 指派 / 赋值）↳ *assignment*
  - de- (标出轮廓) + sign → **design**（设计 / 构思）↳ *designate (指定/任命)*
  - re- (签字退回) + sign → **resign**（辞职 / 顺从(resign to)）↳ *resignation*
  - sign + -ificant → **significant**（显著的 / 重大的）↳ *significance*
  - *托福延伸钩子*：consign（托运/把…置于）、insignia（徽章）

- [ ] **#101 `mens / meas` = 测量 / 维度 (measure)**
  - meas + -ure → **measure**（测量 / 措施 / 衡量）↳ *measurement, measurable*
  - di- (分开量) + mens → **dimension**（维度 / 尺寸规模）↳ *dimensional*
  - im- (不可测量) + mens → **immense**（巨大的 / 广大的）↳ *immensely*
  - *托福延伸钩子*：commensurate（与…相称的 commensurate with）

- [ ] **#109 `equ /iqu` = 相等 / 均平 (equal, even)**
  - equ + -al → **equal**（相等的 / 胜任(be equal to)）↳ *equality, equation (方程)*
  - ad- (刚好够平) + equ → **adequate**（足够的 / 胜任的）↳ *inadequate (不足的)*
  - equ + -ivalent → **equivalent**（等价的 / 相等物）↳ *equivalence*
  - equ + -ity → **equity**（公平 / 股权净值）↳ *equilibrium (均衡态)*
  - *托福延伸钩子*：ubiquitous / iniquity → 重点记 unequivocal（毫不含糊的）、equitable（公正合理的）

- [ ] **#115 `crit / cris / crim` = 审断 / 区分 / 紧要关头 (judge, separate)**
  - crit + -ical → **critical**（批判性的 / 关键危急的）↳ *critic, criticize, criticism*
  - crit + -erion → **criterion**（评判标准(复数 criteria)）↳ *hypocrite (伪君子)*
  - cris + -is → **crisis**（危机 / 转折关头）↳ *crises*
  - dis- (分开区别) + crim → **discriminate**（区分 / 歧视）↳ *discrimination, crime*
  - *托福延伸钩子*：criterion-referenced（标准参照的）、recrimination（相互指责）

- [ ] **#116 `stinct / stim` = 刺 / 激发 / 戳记区分 (prick, mark, goad)**
  - di- (戳记分开) + stinct → **distinct**（截然不同的 / 清晰的）↳ *distinction, distinctive, distinguish*
  - in- (内在驱力刺) + stinct → **instinct**（本能 / 直觉）↳ *instinctive*
  - ex- (刺灭扎灭) + tinguish → **extinguish**（扑灭 / 使消亡）↳ *extinct (灭绝的), extinction*
  - stim + -ulate → **stimulate**（刺激 / 激励促进）↳ *stimulus, stimulation*
  - *托福延伸钩子*：instigate（煽动/唆使）

### Ch07｜商业、价值与资源配置（C轨·现实与学科区 · 共 12 棵核心词根树）
> **场景语境锚点**：六账户财务规划、商业模式闭环、补贴申报与资源杠杆

- [ ] **#018 `pend / pens` = 悬挂 / 称量 / 花费 (hang, weigh, pay)**
  - de- (在下) + pend → **depend**（依赖 / 取决于）↳ *dependent, independent*
  - sus- (在下) + pend → **suspend**（暂停 / 悬挂 / 停职）↳ *suspension*
  - ex- (出) + pens → **expense**（开销 / 代价）↳ *expensive, expend (耗费)*
  - com- (共同称平) + pens → **compensate**（补偿 / 弥补）↳ *compensation*
  - ap- (挂上) + pend → **append**（附加 / 追加）↳ *appendix (附录)*
  - *托福延伸钩子*：indispensable（不可或缺的）、impending（迫在眉睫的）

- [ ] **#050 `cand / cend` = 白热 / 发光 / 点燃 (glow, white)**
  - cand + -idate → **candidate**（候选人 / 报考者(穿白袍者)）↳ *candidacy*
  - cand + -id → **candid**（坦率的 / 直言不讳的）↳ *candle*
  - in- (向内唤起热力) + cent → **incentive**（激励 / 诱因）↳ *incense (激怒/熏香)*
  - *托福延伸钩子*：incandescent（白炽的/耀眼的）、incendiary（煽动性的/纵火的）

- [ ] **#064 `sum / sumpt` = 拿取 / 采用 (take)**
  - con- (全部拿光) + sum → **consume**（消耗 / 消费）↳ *consumption, consumer*
  - as- (拿过来当真) + sum → **assume**（假设 / 承担(责任)）↳ *assumption (前提假设)*
  - re- (重新拿起) + sum → **resume**（恢复 / 继续 / 简历）↳ *resumption*
  - pre- (预先拿定) + sum → **presume**（推定 / 揣测）↳ *presumably*
  - *托福延伸钩子*：sumptuous（奢华的）、presumptuous（冒昧自大的）

- [ ] **#085 `ten / tain / tin` = 握持 / 保持 (hold, keep)**
  - con- (全部握住) + tain → **contain**（包含 / 遏制(负面扩散)）↳ *container*
  - main- (手) + tain → **maintain**（维持 / 维护 / 坚称）↳ *maintenance*
  - sus- (在下面撑住) + tain → **sustain**（支撑 / 可持续维持）↳ *sustainable*
  - re- (留住) + tain → **retain**（保留 / 保持记忆）↳ *retention (留存率), obtain*
  - con- (连绵不断) + tin → **continue**（继续 / 延续）↳ *continuous, tenable*
  - *托福延伸钩子*：abstain（弃权/戒除）、pertinent（切题的/相关的）

- [ ] **#090 `serv` = 守护 / 保持 / 服务 (keep, protect, serve)**
  - pre- (预先护住) + serv → **preserve**（保护 / 保存 / 维持）↳ *preservation*
  - con- (共同守住不浪费) + serv → **conserve**（节约 / 保护自然）↳ *conservative, conservation*
  - re- (留存备用) + serv → **reserve**（储备 / 预订 / 克制）↳ *reservation, reservoir (水库/蓄水池)*
  - ob- (守望审视) + serv → **observe**（观察 / 遵守(规则)）↳ *observation, deserve (值得)*
  - *托福延伸钩子*：subservient（屈从的/次要服务性的）

- [ ] **#092 `dat / dit / don` = 给予 / 交付 (give)**
  - don + -ate → **donate**（捐赠 / 捐献）↳ *donation, donor*
  - dat + -a → **data**（数据(已知给定值)）↳ *database*
  - e- (给出发表) + dit → **edit**（编辑 / 校订）↳ *edition, editor*
  - tra- (跨代交传) + dit → **tradition**（传统 / 惯例）↳ *traditional, pardon (宽恕)*
  - *托福延伸钩子*：endow（资助/赋予才华 be endowed with）、anecdote（轶事）

- [ ] **#093 `trib` = 分配 / 赋予 / 进贡 (allot, pay)**
  - con- (共同拿出) + trib → **contribute**（贡献 / 促成(contribute to) / 投稿）↳ *contribution*
  - dis- (分开发放) + trib → **distribute**（分配 / 分发 / 分布）↳ *distribution (概率分布)*
  - at- (归属给) + trib → **attribute**（把…归因于(attribute A to B) / 属性）↳ *attribution*
  - *托福延伸钩子*：tribute（致敬/贡品）、retribution（报应/惩处）

- [ ] **#094 `fund / found` = 底部 / 奠基 (bottom, base)**
  - fund → **fund**（基金 / 资金 / 资助）↳ *funding*
  - found + -ation → **foundation**（基础 / 地基 / 基金会）↳ *founder (创始人)*
  - fund + -amental → **fundamental**（根本的 / 基础的）↳ *fundamentally*
  - pro- (深入到底) + found → **profound**（深刻的 / 深远的）↳ *profundity*
  - *托福延伸钩子*：unfounded（毫无根据的）

- [ ] **#104 `part / port(分)` = 部分 / 划分 (part, divide)**
  - part + -icipate → **participate**（参与 / 参加）↳ *participant*
  - part + -icular → **particular**（特定的 / 挑剔的(in particular)）↳ *particularly*
  - part + -ial → **partial**（部分的 / 偏袒的）↳ *impartial (公正不偏的)*
  - pro- (按份额) + porti + -on → **proportion**（比例 / 份额）↳ *proportional, particle (粒子)*
  - *托福延伸钩子*：compartment（隔间/独立舱室）、bipartisan（两党合作的）

- [ ] **#113 `val / vail` = 价值 / 强健有效 (worth, strong)**
  - e- (估出) + val + -uate → **evaluate**（评估 / 估值）↳ *evaluation*
  - val + -id → **valid**（有效的 / 有根据的）↳ *validate (验证集 validation), invalid*
  - pre- (占上风) + vail → **prevail**（盛行 / 占优势(prevail over)）↳ *prevalent (普遍流行的)*
  - a- (起效用) + vail + -able → **available**（可用的 / 有空的）↳ *availability, value*
  - *托福延伸钩子*：ambivalent（心情矛盾的/爱恨交织的）

- [ ] **#114 `preci / prais` = 价值 / 估价 (price, value)**
  - ap- (看重价值) + preci → **appreciate**（欣赏 / 感激 / 升值）↳ *appreciation*
  - preci + -ous → **precious**（珍贵的 / 宝贵的）↳ *price*
  - de- (跌价) + preci → **depreciate**（贬值 / 折旧 / 轻视）↳ *depreciation*
  - ap- + prais → **appraise**（评估 / 鉴定(绩效/资产)）↳ *appraisal, praise*
  - *托福延伸钩子*：appreciable（相当可观的/足以察觉的）

- [ ] **#117 `fid / fi` = 信任 / 信念 (trust, faith)**
  - con- (完全信) + fid → **confident**（自信的 / 确信的）↳ *confidence, confidential (机密的)*
  - de- (背弃不服) + fy → **defy**（违抗 / 蔑视 / 无法(defy description)）↳ *defiance (违抗 in defiance of)*
  - fid + -elity → **fidelity**（保真度 / 忠诚）↳ *faith*
  - *托福延伸钩子*：affidavit（宣誓书）、perfidy（背信弃义）

### Ch08｜工程、制造与物理作用（C轨·现实与学科区 · 共 15 棵核心词根树）
> **场景语境锚点**：硬件装机改造、物理力学直觉、工业制造与空间传输

- [ ] **#003 `ject` = 投 / 扔 / 射 (throw, cast)**
  - pro- (向前) + ject → **project**（投射 / 项目 / 预计）↳ *projection, projector*
  - re- (向后) + ject → **reject**（拒绝 / 驳回）↳ *rejection*
  - in- (向内) + ject → **inject**（注入 / 注射）↳ *injection*
  - ob- (迎面) + ject → **object**（反对 / 物体 / 目标）↳ *objective (客观的/目标)*
  - sub- (在下) + ject → **subject**（使服从 / 主题 / 实验对象）↳ *subjective (主观的)*
  - *托福延伸钩子*：trajectory（轨道/演进轨迹）、conjecture（推测/臆测）

- [ ] **#004 `press` = 压 / 按 (press, squeeze)**
  - im- (向内) + press → **impress**（给…留下印象 / 压印）↳ *impression, impressive*
  - ex- (向外) + press → **express**（表达 / 特快）↳ *expression*
  - de- (向下) + press → **depress**（使沮丧 / 压低 / 萧条）↳ *depression*
  - com- (共同) + press → **compress**（压缩）↳ *compression*
  - sup- (向下) + press → **suppress**（压制 / 抑制）↳ *suppression*
  - *托福延伸钩子*：oppress（压迫）、irrepressible（抑制不住的）

- [ ] **#006 `rupt` = 破 / 裂 / 断 (break, burst)**
  - inter- (中间) + rupt → **interrupt**（打断 / 中断信号）↳ *interruption*
  - e- (向外) + rupt → **erupt**（喷发 / 爆发）↳ *eruption*
  - cor- (全部) + rupt → **corrupt**（腐败的 / 损坏(数据)）↳ *corruption*
  - bank + rupt → **bankrupt**（破产的）↳ *bankruptcy*
  - ab- (离开) + rupt → **abrupt**（突然的 / 唐突的）↳ *abruptly*
  - *托福延伸钩子*：disrupt（扰乱/颠覆性创新 disruptive）、rupture（破裂/决裂）

- [ ] **#008 `flict` = 打击 / 碰撞 (strike)**
  - con- (共同) + flict → **conflict**（冲突 / 矛盾）↳ *conflicting*
  - in- (向内) + flict → **inflict**（施加(伤害/痛苦)）↳ *infliction*
  - af- (朝向) + flict → **afflict**（折磨 / 使痛苦）↳ *affliction*
  - *托福延伸钩子*：infliction（施加惩罚）、afflicted with（深受…折磨）

- [ ] **#011 `cid / cis` = 切掉 / 裁断 (cut, kill)**
  - de- (切下) + cid → **decide**（决定 / 裁断）↳ *decision, decisive (决定性的)*
  - pre- (预先切齐) + cis → **precise**（精确的 / 严谨的）↳ *precision (精度/查准率)*
  - con- (全部切净) + cis → **concise**（简明扼要的）↳ *conciseness*
  - sui- (自己) + cid → **suicide**（自杀）↳ *pesticide (杀虫剂)*
  - *托福延伸钩子*：incisive（一针见血的/敏锐的）、excise（切除/删去）

- [ ] **#012 `trud / trus` = 推挤 / 闯入 (thrust, push)**
  - in- (向内) + trud → **intrude**（闯入 / 侵扰）↳ *intrusion, intruder*
  - pro- (向前) + trud → **protrude**（突出 / 伸出）↳ *protrusion*
  - ex- (向外) + trud → **extrude**（挤压出 / 排出）↳ *extrusion*
  - *托福延伸钩子*：unobtrusive（不显眼的/不打扰人的）、abstruse（深奥难懂的）

- [ ] **#015 `port` = 搬运 / 港口 (carry)**
  - ex- (出) + port → **export**（出口 / 导出）↳ *exporter*
  - im- (入) + port → **import**（进口 / 导入）↳ *important*
  - trans- (跨) + port → **transport**（运输 / 传输）↳ *transportation*
  - sup- (在下承托) + port → **support**（支持 / 支撑）↳ *supportive*
  - port + -able → **portable**（便携式的 / 可移植的）↳ *portfolio (作品集/投资组合)*
  - *托福延伸钩子*：deport（驱逐出境）、rapport（融洽关系）

- [ ] **#019 `mov / mot / mob` = 移动 / 驱动 (move)**
  - pro- (向前) + mot → **promote**（促进 / 晋升 / 推广）↳ *promotion*
  - mot + -ive → **motive**（动机 / 目的）↳ *motivate, motivation*
  - re- (远) + mot → **remote**（遥远的 / 远程的）↳ *remotely*
  - e- (向外) + mot → **emotion**（情绪 / 情感）↳ *emotional*
  - mob + -ile → **mobile**（可移动的 / 流动的）↳ *mobility (社会流动性), mobilize*
  - *托福延伸钩子*：demote（降职）、locomotion（运动/移动能力）

- [ ] **#027 `veh / vect / vey` = 载运 / 传导 (carry, convey)**
  - veh + -icle → **vehicle**（车辆 / 媒介载体）↳ *vehicular*
  - con- (共同) + vey → **convey**（传达(思想) / 运送）↳ *conveyor*
  - sur- (在上看/巡) + vey → **survey**（调查 / 勘测 / 概览）↳ *surveillance*
  - vect + -or → **vector**（向量 / 矢量 / 传播媒介）↳ *vectorize*
  - *托福延伸钩子*：convection（对流）、vehement（激烈的/猛烈的）

- [ ] **#028 `flect / flex` = 弯曲 / 转向 (bend)**
  - re- (向后) + flect → **reflect**（反射 / 反映 / 反思）↳ *reflection, reflective*
  - flex + -ible → **flexible**（灵活的 / 有弹性的）↳ *flexibility*
  - de- (偏离) + flect → **deflect**（使偏斜 / 转移批评）↳ *deflection*
  - *托福延伸钩子*：inflection（语调变化/拐点 inflection point）、reflex（条件反射）

- [ ] **#029 `plic / ply / plex` = 折叠 / 交织 (fold)**
  - ap- (向) + ply → **apply**（应用 / 申请）↳ *application, applicable*
  - im- (向内折) + ply → **imply**（暗示 / 意味着）↳ *implication (隐含意义/影响)*
  - ex- (展开) + plic + -it → **explicit**（明确的 / 显式的）↳ *implicit (隐式的)*
  - com- (多重折) + plex → **complex**（复杂的 / 综合体）↳ *complicate, complexity*
  - de- (展开使用) + ploy → **deploy**（部署 / 调度）↳ *deployment, employ*
  - *托福延伸钩子*：replicate（复现/复制）、perplex（使困惑不解）

- [ ] **#031 `tort` = 扭曲 / 拧 (twist)**
  - dis- (拧歪) + tort → **distort**（扭曲 / 失真 / 歪曲）↳ *distortion*
  - tort + -ure → **torture**（折磨 / 拷问）↳ *torturous*
  - ex- (拧出) + tort → **extort**（勒索 / 敲诈）↳ *extortion*
  - re- (反拧) + tort → **retort**（反驳 / 回嘴）↳ *torch (火把)*
  - *托福延伸钩子*：contort（扭曲变形）、tortuous（曲折迂回的）

- [ ] **#032 `fus / fut` = 倾倒 / 熔合 / 流散 (pour, melt)**
  - con- (混倒) + fus → **confuse**（使困惑 / 混淆）↳ *confusion*
  - re- (倒回) + fus → **refuse**（拒绝 / 回绝）↳ *refusal, refute (驳斥)*
  - dif- (四散) + fus → **diffuse**（扩散 / 弥漫）↳ *diffusion (扩散模型)*
  - fus + -ion → **fusion**（融合 / 核聚变）↳ *fuse (保险丝/融合)*
  - *托福延伸钩子*：profuse（大量的/充沛的）、infuse（注入活力）

- [ ] **#039 `bat` = 击打 / 搏斗 (beat)**
  - de- (加强) + bat → **debate**（辩论 / 争论）↳ *debatable*
  - com- (共同) + bat → **combat**（战斗 / 抗击）↳ *combatant*
  - bat + -ter → **batter**（连续猛击 / 电池(battery)）↳ *battle*
  - *托福延伸钩子*：abate（减弱/平息风暴或税费）、unabated（势头不减的）

- [ ] **#040 `frag / fract` = 打碎 / 断裂 (break)**
  - frag + -ile → **fragile**（脆弱的 / 易碎的）↳ *fragility (反脆弱 antifragile)*
  - frag + -ment → **fragment**（碎片 / 片段）↳ *fragmentation (碎片化)*
  - fract + -ion → **fraction**（分数 / 极小部分）↳ *fracture (骨折/断裂)*
  - *托福延伸钩子*：infraction（违规/违法行为）、refract（折射）

### Ch09｜科研、探索与技术实验（C轨·现实与学科区 · 共 11 棵核心词根树）
> **场景语境锚点**：计算社会科学研究、实验室方法、论文阅读与跨学科探索

- [ ] **#033 `spers / spars` = 撒播 / 分散 (scatter)**
  - dis- (四处) + spers → **disperse**（分散 / 驱散 / 散播）↳ *dispersion (离散度)*
  - spars + -e → **sparse**（稀疏的(矩阵/数据)）↳ *sparsity*
  - *托福延伸钩子*：intersperse（点缀/穿插）、aspersion（诽谤）

- [ ] **#049 `luc / lumin / lustr` = 光 / 照亮 (light, shine)**
  - il- (上光) + lustr + -ate → **illustrate**（说明 / 阐明 / 插图）↳ *illustration, illustrative*
  - il- (向内) + lumin + -ate → **illuminate**（照亮 / 启发阐明）↳ *illumination*
  - trans- (透) + luc + -ent → **translucent**（半透明的）↳ *lucid (清晰易懂的)*
  - *托福延伸钩子*：elucidate（透彻阐明）、luminary（行业泰斗/发光体）

- [ ] **#063 `lect / lig(选)` = 挑选 / 收集 / 阅读 (choose, gather, read)**
  - col- (共同) + lect → **collect**（收集 / 采集）↳ *collection, collective (集体的)*
  - se- (分开) + lect → **select**（选择 / 精选）↳ *selection, selective*
  - e- (挑出) + lect → **elect**（选举 / 选择做）↳ *election, eligible (有资格的)*
  - neg- (不) + lect → **neglect**（忽视 / 疏忽）↳ *negligible (可忽略不计的)*
  - inter- (中间辨识) + lect → **intellect**（智力 / 理解力）↳ *intellectual, lecture (讲座)*
  - *托福延伸钩子*：eclectic（兼收并蓄的）、predilection（偏爱）

- [ ] **#066 `prehend / pris` = 抓住 / 领悟 (seize, grasp)**
  - com- (全部抓住) + prehend → **comprehend**（理解 / 领悟）↳ *comprehensive (全面的/综合的)*
  - com- (包含) + pris → **comprise**（包含 / 由…组成）↳ *enterprise (企业/进取心)*
  - sur- (超乎意料抓) + pris → **surprise**（使惊奇）↳ *imprison (监禁)*
  - *托福延伸钩子*：apprehend（逮捕/忧虑/领会）、reprehensible（应受谴责的）

- [ ] **#067 `opt` = 选择 / 抉择 (choose)**
  - opt + -ion → **option**（选项 / 选择权）↳ *optional (可选的)*
  - ad- (采纳过来) + opt → **adopt**（采纳(方案) / 收养）↳ *adoption*
  - opt (v.) → **opt**（选择(opt for / opt out)）↳ *opt-in*
  - *托福延伸钩子*：co-opt（吸纳/收编）

- [ ] **#078 `gram / graph` = 书写 / 图表记录 (write, draw)**
  - para- (旁注分段) + graph → **paragraph**（段落）↳ *graph, graphic (生动的/图像的)*
  - dia- (穿过对角) + gram → **diagram**（架构图 / 示意图）↳ *program*
  - bio- (生命) + graph → **biography**（传记）↳ *autobiography*
  - *托福延伸钩子*：epigram（警句）、demographic（人口统计学的）

- [ ] **#097 `fac / fic / fect` = 做 / 制造 / 作用 (make, do)**
  - af- (对…起作用) + fect → **affect**（影响 / 打动）↳ *effect (效果/实现), effective*
  - ef- (做出成果) + fic → **efficient**（高效的）↳ *efficiency, sufficient (充足的)*
  - de- (没做好) + fect → **defect**（缺陷 / 瑕疵）↳ *defective, deficiency (缺乏)*
  - fac + -tor → **factor**（因素 / 因子）↳ *facilitate (促进/使便利), facility*
  - arti- (技艺) + fic → **artificial**（人工的 / 人造的）↳ *infect (感染), manufacture*
  - *托福延伸钩子*：proficient（精通熟练的）、facet（事物的某一方面）

- [ ] **#098 `cre / cresc / cret` = 生长 / 创造 / 增长 (grow, make)**
  - crea + -te → **create**（创造 / 创建）↳ *creative, creature*
  - in- (向内长) + creas → **increase**（增加 / 增长）↳ *decrease (减少)*
  - con- (长到一起凝结) + cret → **concrete**（具体的 / 混凝土）↳ *concretely*
  - re- (补充新兵长壮) + cru → **recruit**（招募 / 招聘新成员）↳ *recruitment*
  - *托福延伸钩子*：accrue（自然增长/积累利息）、increment（增量 incremental）

- [ ] **#099 `gen / gener` = 产生 / 种族 / 基因 (birth, produce, kind)**
  - gener + -ate → **generate**（生成 / 产生）↳ *generation, generative*
  - gen + -uine → **genuine**（真正的 / 真诚的）↳ *genuinely*
  - gener + -al → **general**（普遍的 / 总体）↳ *generalize (泛化能力)*
  - gen + -etic → **genetic**（基因的 / 遗传的）↳ *genius, gender, generous*
  - *托福延伸钩子*：indigenous（本土原生的）、homogeneous（同质化的）

- [ ] **#102 `term / termin` = 界碑 / 终点 / 期限 (boundary, end)**
  - de- (划定界限) + termin → **determine**（决定 / 查明 / 测定）↳ *determination*
  - termin + -al → **terminal**（终端 / 末期的 / 航站楼）↳ *terminate (终止进程)*
  - term → **term**（术语 / 学期 / 条款 / 期限）↳ *terminology (专业术语学)*
  - *托福延伸钩子*：exterminate（根除/灭绝）、indeterminate（不确定的）

- [ ] **#108 `labor` = 劳动 / 苦心经营 (toil, work)**
  - col- (共同) + labor + -ate → **collaborate**（协作 / 合作研究）↳ *collaboration*
  - e- (苦心做细) + labor + -ate → **elaborate**（详尽阐述 / 精心制作的）↳ *elaboration*
  - labor + -atory → **laboratory**（实验室）↳ *laborious (费劲耗时的)*
  - *托福延伸钩子*：belabor（就某事喋喋不休/过度冗长解释）

### Ch10｜社会、关系与日常协同（C轨·现实与学科区 · 共 12 棵核心词根树）
> **场景语境锚点**：日常高频生活沟通、团队协作边界、家庭与社会网络

- [ ] **#023 `vad / vas` = 走 / 趟过 / 闯 (go, wade)**
  - in- (向内) + vad → **invade**（入侵 / 侵占）↳ *invasion, invasive*
  - e- (向外) + vad → **evade**（逃避 / 规避）↳ *evasion, evasive (闪烁其词的)*
  - per- (贯穿) + vad → **pervade**（弥漫 / 遍及）↳ *pervasive (无处不在的)*
  - *托福延伸钩子*：pervasive（渗透各处的/普遍的）、evasive（逃避的）

- [ ] **#024 `ven / vent` = 来 / 降临 (come)**
  - pre- (预先) + vent → **prevent**（预防 / 阻止）↳ *prevention*
  - in- (走入) + vent → **invent**（发明 / 虚构）↳ *invention, inventory (库存盘点)*
  - con- (共同来) + ven → **convene**（召集 / 开会）↳ *convention (惯例/大会), conventional*
  - inter- (中间) + ven → **intervene**（干预 / 介入）↳ *intervention*
  - re- (回) + ven + -ue → **revenue**（财政收入 / 营收）↳ *avenue (途径/大街)*
  - *托福延伸钩子*：circumvent（绕过/规避限制）、advent（到来/问世）

- [ ] **#025 `it` = 走 / 行走路径 (go)**
  - ex- (出) + it → **exit**（出口 / 退出）↳ *transit (中转/通行)*
  - in- (入) + it + -ial → **initial**（最初的 / 初始的）↳ *initiate (启动), initiative (主动性)*
  - trans- (跨) + it + -ion → **transition**（过渡 / 状态迁移）↳ *transitional*
  - ambi- (四处走) + it → **ambition**（抱负 / 野心）↳ *ambitious*
  - circu- (环绕) + it → **circuit**（电路 / 巡回）↳ *circuitry*
  - *托福延伸钩子*：transient（短暂的/瞬态的）、itinerary（行程路线单）

- [ ] **#034 `greg` = 群体 / 聚拢 (flock, herd)**
  - ag- (向一处) + greg → **aggregate**（聚合 / 总计 / 汇总）↳ *aggregation*
  - se- (分开) + greg → **segregate**（隔离 / 分离）↳ *segregation*
  - greg + -arious → **gregarious**（群居的 / 爱交际的）↳ *congregate (聚集)*
  - *托福延伸钩子*：egregious（极坏的/离谱出群的）、congregation（集会人群）

- [ ] **#035 `junct / join` = 连接 / 结合 (join)**
  - con- (共同) + junct → **conjunction**（连词 / 结合(in conjunction with)）↳ *conjunct*
  - junct + -ion → **junction**（连接点 / 枢纽交叉口）↳ *juncture (关键节点)*
  - ad- (附加) + junct → **adjunct**（附属物 / 兼职客座的）↳ *joint (联合的/关节)*
  - *托福延伸钩子*：disjunction（分离/析取）、injunction（法院禁令）

- [ ] **#036 `lig / li / ly` = 捆绑 / 联结 (bind)**
  - ob- (朝向) + lig → **oblige**（迫使 / 施恩效劳）↳ *obligation (义务), obligatory*
  - re- + ly → **rely**（依赖 / 依靠）↳ *reliable (可靠的), reliability*
  - al- + ly → **ally**（盟友 / 结盟）↳ *alliance (联盟)*
  - li + -able → **liable**（有责任的 / 易于…的）↳ *liability (负债/责任)*
  - *托福延伸钩子*：allegiance（效忠）、ligament（韧带）

- [ ] **#065 `hab / hib` = 拥有 / 握持 / 居住 (have, hold)**
  - hab + -it → **habit**（习惯 / 习性）↳ *habitual, habitat (栖息地)*
  - in- (在里面住) + hab + -it → **inhabit**（居住于 / 栖息）↳ *inhabitant (居民)*
  - ex- (拿出来展示) + hib → **exhibit**（展示 / 展览 / 表现出）↳ *exhibition*
  - pro- (向前挡住) + hib → **prohibit**（禁止 / 阻止）↳ *prohibition*
  - in- (向内按住) + hib → **inhibit**（抑制 / 约束）↳ *inhibition*
  - *托福延伸钩子*：rehabilitate（使康复/修复声誉）、prohibitive（贵得令人却步的）

- [ ] **#087 `sid / sed / sess` = 坐 / 落座沉淀 (sit, settle)**
  - re- (常坐居住) + sid → **reside**（居住 / 存在于(reside in)）↳ *resident, residential*
  - pre- (坐在前面主持) + sid → **preside**（主持 / 掌管(preside over)）↳ *president*
  - sub- (坐在下面托底) + sid → **subsidy**（补贴 / 津贴）↳ *subsidiary (子公司/辅助的)*
  - as- (坐旁估税) + sess → **assess**（评估 / 估算）↳ *assessment, session (会期/会话)*
  - ob- (盘踞心头) + sess → **obsess**（使着迷 / 困扰）↳ *obsession*
  - *托福延伸钩子*：subside（平息/退落）、sedentary（久坐不动的）

- [ ] **#088 `cub / cumb` = 躺卧 / 伏靠 (lie down)**
  - in- (伏在上面孵) + cub → **incubate**（孵化 / 培育项目）↳ *incubator*
  - suc- (躺倒在下面) + cumb → **succumb**（屈服于 / 死于(succumb to)）↳ *cumbersome (笨重繁琐的)*
  - *托福延伸钩子*：encumber（拖累/阻碍）、incumbent（现任的/义不容辞的）

- [ ] **#089 `her / hes` = 粘附 / 黏着 (stick)**
  - ad- (向) + her → **adhere**（坚持 / 遵守 / 粘附(adhere to)）↳ *adherence*
  - co- (共同粘合) + her → **coherent**（连贯的 / 条理清楚的）↳ *coherence, cohesion (内聚力)*
  - in- (生来粘在里面) + her → **inherent**（固有的 / 内在的）↳ *inherently*
  - hes + -itate → **hesitate**（犹豫 / 踌躇）↳ *hesitation*
  - *托福延伸钩子*：adhesive（黏合剂/带黏性的）

- [ ] **#120 `civ / cit` = 公民 / 城市 (citizen, city)**
  - civ + -il → **civil**（公民的 / 民事的 / 文明礼貌的）↳ *civilian (平民)*
  - civ + -ilize → **civilize**（使文明 / 教化）↳ *civilization*
  - civ + -ic → **civic**（市政的 / 公民责任的）↳ *citizen, city*
  - *托福延伸钩子*：civility（礼貌/谦恭）

- [ ] **#122 `soci` = 同伴 / 结社联合 (companion, ally)**
  - as- (向一起结伴) + soci → **associate**（把…联系起来 / 合伙人 / 副的）↳ *association*
  - soci + -al → **social**（社会的 / 社交的）↳ *socialize, society*
  - soci + -ology → **sociology**（社会学）↳ *sociological*
  - *托福延伸钩子*：dissociate（分离/切割关系）

### Ch11｜时间、生命与自然生态（C轨·现实与学科区 · 共 13 棵核心词根树）
> **场景语境锚点**：托福自然科学阅读（生物/地质/生态/气象）高频场景

- [ ] **#123 `temp / tempor` = 时间 / 时机节度 (time, season)**
  - tempor + -ary → **temporary**（暂时的 / 临时的）↳ *temporarily*
  - con- (同一时代) + tempor → **contemporary**（当代的 / 同时代的人）↳ *tempo (节奏)*
  - temp + -erate → **temperate**（温和的(气候) / 有节制的）↳ *temperature, temper (脾气/调和)*
  - *托福延伸钩子*：extemporaneous（即席无稿的）、temporal（时间的/世俗的）

- [ ] **#124 `chron` = 时间序列 (time)**
  - chron + -ic → **chronic**（慢性的 / 长期顽固的）↳ *chronically*
  - syn- (共同) + chron + -ize → **synchronize**（同步 / 同时发生）↳ *synchronous, asynchronous (异步的)*
  - chron + -ology → **chronology**（年代序列 / 大事记）↳ *chronological (按时间顺序的)*
  - *托福延伸钩子*：anachronism（时代错置的事物/过时之物）、chronicle（编年史/记录）

- [ ] **#125 `ann / enn` = 年 / 周年周期 (year)**
  - ann + -ual → **annual**（每年的 / 年度的）↳ *annually*
  - ann + -iversary → **anniversary**（周年纪念日）↳ *biannual*
  - mill- (千) + enn + -ium → **millennium**（一千年 / 千禧年）↳ *centennial*
  - *托福延伸钩子*：perennial（常年的/长期反复存在的难题）

- [ ] **#126 `nov` = 新 / 革新 (new)**
  - in- (向内引入新) + nov → **innovate**（创新 / 革新）↳ *innovation, innovative*
  - nov + -el → **novel**（新颖的(adj.) / 长篇小说(n.)）↳ *novelty (新奇事物)*
  - re- (翻新) + nov + -ate → **renovate**（翻新 / 修复建筑）↳ *renovation, novice (新手)*
  - *托福延伸钩子*：nova（新星）

- [ ] **#127 `ant / anc` = 在前 / 古老先祖 (before, old)**
  - anc + -ient → **ancient**（古代的 / 古老的）↳ *ancestor (祖先)*
  - ant + -ique → **antique**（古董 / 古老的）↳ *antiquity*
  - ad- + vant + -age → **advantage**（优势 / 有利条件(在前领先)）↳ *disadvantage*
  - *托福延伸钩子*：antiquated（陈旧过时的）、antecedent（前因/先行词）

- [ ] **#128 `viv / vit` = 生命 / 存活 (live, life)**
  - sur- (越过灾难活) + viv → **survive**（幸存 / 挺过）↳ *survival, survivor*
  - re- (重获生机) + viv → **revive**（复兴 / 苏醒 / 恢复）↳ *revival*
  - vit + -al → **vital**（至关重要的 / 维持生命的）↳ *vitality (生命力/活力)*
  - viv + -id → **vivid**（生动的 / 鲜明的）↳ *vitamin*
  - *托福延伸钩子*：viable（切实可行的 MVP = Minimum Viable Product）、vivacious（活泼的）

- [ ] **#129 `bio` = 生物 / 生命有机体 (life)**
  - bio + -logy → **biology**（生物学）↳ *biological*
  - anti- (抗) + bio + -tic → **antibiotic**（抗生素）↳ *biochemistry*
  - bio + -diversity → **biodiversity**（生物多样性）↳ *biometric (生物识别的)*
  - *托福延伸钩子*：symbiosis（共生关系 symbiotic）、biosphere（生物圈）

- [ ] **#130 `nat / nai` = 出生 / 天生本性 (born)**
  - nat + -ure → **nature**（自然 / 本性本质）↳ *natural*
  - nat + -ive → **native**（本土的 / 原生的 / 母语者）↳ *nation, national*
  - in- (生在里面) + nat → **innate**（天生的 / 固有的）↳ *naive (天真轻信的)*
  - *托福延伸钩子*：nascent（初生的/萌芽期的）、cognate（同源词）

- [ ] **#131 `mort` = 死亡 / 终结 (death)**
  - mort + -al → **mortal**（终有一死的 / 致命的 / 凡人）↳ *mortality (死亡率), immortal*
  - mort + -gage → **mortgage**（按揭抵押贷款(死契)）↳ *postmortem (事后复盘验尸报告)*
  - *托福延伸钩子*：moribund（垂死的/停滞衰退的）、mortify（使极其难堪）

- [ ] **#132 `uni / un` = 单一 / 统一 (one)**
  - uni + -te → **unite**（联合 / 团结）↳ *unity, union*
  - uni + -que → **unique**（独特的 / 唯一的）↳ *uniqueness*
  - uni + -form → **uniform**（统一的 / 均匀分布的 / 制服）↳ *unify (统一), universal (普遍的)*
  - *托福延伸钩子*：unilateral（单边的）、unison（一致调和 in unison）

- [ ] **#133 `du / doub` = 二 / 双重 (two)**
  - du + -al → **dual**（双重的 / 双轨的）↳ *duality*
  - du + -plicate → **duplicate**（复制 / 重复的副本）↳ *duplication (去重 deduplicate)*
  - doub + -t → **doubt**（怀疑(心分两头)）↳ *doubtful, undoubtedly*
  - *托福延伸钩子*：dubious（可疑的/靠不住的）、duplicity（口是心非）

- [ ] **#134 `medi / mid` = 中间 / 媒介 (middle)**
  - im- (中间无间隔) + medi → **immediate**（立即的 / 直接紧邻的）↳ *immediately*
  - medi + -um → **medium**（媒介 / 中等的(复数 media)）↳ *median (中位数)*
  - medi + -ate → **mediate**（调解 / 斡旋 / 起中介作用）↳ *intermediate (中级的/中间层)*
  - *托福延伸钩子*：mediocre（平庸的）、remedy（补救措施/疗法）

- [ ] **#135 `vac / van / void` = 空 / 虚无 (empty)**
  - vac + -ant → **vacant**（空缺的 / 空闲的）↳ *vacancy, vacation*
  - vac + -uum → **vacuum**（真空 / 空白状态）↳ *evacuate (疏散/撤离)*
  - a- (避开落空) + void → **avoid**（避免 / 规避）↳ *unavoidable, void (无效的/空白)*
  - van + -ish → **vanish**（消失 / 梯度消失(vanishing)）↳ *vain (徒劳的 in vain / 自负的)*
  - *托福延伸钩子*：devoid（完全没有 devoid of）、evanescent（转瞬即逝的）
