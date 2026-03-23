import { useState, useMemo, useCallback, useRef, useEffect, createContext, useContext } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN SPEC: 6-color accessible system (collapsed from 9, deuteranopia-safe)
// ─────────────────────────────────────────────────────────────────────────────
const CAT = {
  "Submission":          "#e53e3e",  // Red   — danger/finish
  "Guard System":        "#7c3aed",  // Purple — bottom game
  "Guard Pass":          "#7c3aed",  // Purple — bottom game (merged)
  "Position":            "#2563eb",  // Blue  — control/recovery
  "Escape & Recovery":   "#2563eb",  // Blue  — control/recovery (merged)
  "Leg Entanglement":    "#d97706",  // Amber — specialty/warning
  "Sweep":               "#0891b2",  // Cyan  — dynamic movement
  "Takedown & Throw":    "#0891b2",  // Cyan  — dynamic movement (merged)
  "Style & Meta-system": "#64748b",  // Slate — meta/neutral
};
const SKILL_COL = { Beginner:"#22c55e", Intermediate:"#f59e0b", Advanced:"#ef4444", Elite:"#a855f7" };
const profColor  = p => p>=8?"#fbbf24":p>=5?"#22c55e":p>=3?"#f59e0b":"#555";
const catColor   = t => CAT[t?.category] || "#64748b";
const haptic     = (ms=8) => { try { navigator.vibrate?.(ms); } catch {} };

// ─── Data ────────────────────────────────────────────────────────────────────
const DATA = [{"id":1,"name":"Rear naked choke","aka":["RNC","mata le\u00e3o"],"category":"Submission","subcategory":"Choke","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Medium","related_techniques":["Back mount","Body triangle","Bow and arrow choke","Arm triangle"],"common_setups":["Seatbelt grip \u2192 arm under chin \u2192 second hand clasps bicep","Body triangle \u2192 reach under chin from seatbelt","Turtle roll \u2192 hooks in \u2192 finish"],"primary_counters":["Chin tuck and grip the choking arm","Back escape \u2014 hip escape + seat belt strip","Roll opponent over and come to guard"],"notable_practitioners":["Marcelo Garcia","Gordon Ryan","Roger Gracie"],"notes":"The highest-percentage submission in MMA and no-gi BJJ. Blood choke targeting carotid arteries \u2014 unconsciousness in 3\u20135 seconds if properly applied. The non-choking arm's elbow must align with the opponent's chin centerline.","position_entered_from":["Back mount","Rear mount","Turtle top"],"style_association":["All styles","MMA","Self-defense"]},{"id":2,"name":"Guillotine choke","aka":["Mae hadaka jime","front choke"],"category":"Submission","subcategory":"Choke","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Medium","related_techniques":["Von Flue choke","Arm-in guillotine","Anaconda choke","D'Arce choke","Closed guard"],"common_setups":["Opponent shoots double \u2192 snap head down \u2192 arm under chin \u2192 guard pull","Seated guard \u2192 opponent postures \u2192 reach arm under chin","Arm-in variant: opponent's arm trapped alongside neck"],"primary_counters":["Posture up and stack","Step to the trapped arm's side and drive hips through","Von Flue choke counter (if arm-in)"],"notable_practitioners":["Marcelo Garcia","Renzo Gracie","Tony Ferguson"],"notes":"Can be blood or air choke depending on grip placement. High elbow guillotine is the modern standard \u2014 elbow points skyward to compress carotid. Arm-in variant is harder to defend but requires different mechanics. Extremely common in MMA.","position_entered_from":["Standing","Closed guard","Half guard"],"style_association":["MMA","Wrestling-base BJJ","10th Planet"]},{"id":3,"name":"Arm-in guillotine","aka":["AIG","arm-in ezekiel variant"],"category":"Submission","subcategory":"Choke","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Medium","related_techniques":["Guillotine choke","Anaconda choke","10-finger guillotine"],"common_setups":["Opponent's arm trapped inside the choke alongside the neck","Transition from standard guillotine when opponent defends by tucking arm in","Front headlock with arm trapped \u2014 pull guard to finish"],"primary_counters":["Step to choking arm side \u2014 reduces pressure significantly","Von Flue is NOT applicable here (arm is inside)","Spin to back"],"notable_practitioners":["Marcelo Garcia","Neil Melanson"],"notes":"Trapping the arm inside makes the standard step-to-the-side defense ineffective. Requires more of a squeeze/crunch mechanic than the standard HEG. Often higher percentage from guard pull situations.","position_entered_from":["Standing","Closed guard","Half guard"],"style_association":["MMA","Wrestling-base BJJ"]},{"id":4,"name":"Anaconda choke","aka":["Arm-in front headlock choke","anaconda"],"category":"Submission","subcategory":"Choke","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Medium","related_techniques":["D'Arce choke","Guillotine choke","Peruvian necktie","Turtle top"],"common_setups":["Front headlock \u2192 thread arm under opponent's armpit \u2192 gable grip \u2192 roll over shoulder","Opponent turtles \u2192 reach arm under armpit \u2192 secure neck \u2192 roll","Transition from D'Arce when opponent defends by turning away"],"primary_counters":["Posture and walk away before grip is secured","Roll into the choke to reverse position","Hand fight to prevent the arm thread"],"notable_practitioners":["Eddie Bravo","Marcelo Garcia","Dean Lister"],"notes":"Distinguished from D'Arce by which side the arm threads \u2014 Anaconda threads under the near armpit and rolls over the shoulder. Requires a forward roll to finish. Sets up Peruvian necktie as an alternative.","position_entered_from":["Turtle top","Front headlock","North-south"],"style_association":["Wrestling-base BJJ","No-gi sport BJJ"]},{"id":5,"name":"D'Arce choke","aka":["Brabo choke","no-gi arm triangle"],"category":"Submission","subcategory":"Choke","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Medium","related_techniques":["Anaconda choke","Arm triangle","Head and arm choke","Half guard top"],"common_setups":["Half guard top \u2192 underhook \u2192 thread arm under neck from outside","Front headlock \u2192 arm threads under neck and through armpit","Side control \u2192 far arm trapped \u2192 thread choking arm"],"primary_counters":["Post on the mat before grip is secured","Granby roll escape","Walk hips away and come to knees"],"notable_practitioners":["Joe D'Arce","Gordon Ryan","Garry Tonon"],"notes":"Named after Joe D'Arce who popularized it. Thread direction is opposite to Anaconda \u2014 arm goes under the neck from the outside. Does not require a roll to finish, making it generally higher percentage than Anaconda in top positions.","position_entered_from":["Turtle top","Front headlock","Half guard top"],"style_association":["No-gi sport BJJ","Wrestling-base BJJ","Danaher Death Squad"]},{"id":6,"name":"Triangle choke","aka":["Sankaku jime","front triangle"],"category":"Submission","subcategory":"Choke","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Low","related_techniques":["Armbar from triangle","Omoplata","Closed guard","Stack pass","Rear triangle"],"common_setups":["Closed guard \u2192 push one arm across \u2192 leg over shoulder \u2192 lock triangle","Spider guard \u2192 pull one arm \u2192 shoot triangle","Mount \u2192 reach for armbar \u2192 opponent pulls arm \u2192 transition to triangle"],"primary_counters":["Stack and posture \u2014 drive opponent onto their shoulders","Grab the pants leg / belt and walk hips around","Tuck chin and pull trapped arm across body"],"notable_practitioners":["Rickson Gracie","BJ Penn","Fabricio Werdum"],"notes":"Legs form a figure-four around the opponent's neck and one arm. The trapped arm's shoulder provides the carotid compression on one side, the thigh on the other. Cutting the angle is critical \u2014 hips must be off to the side of the trapped arm.","position_entered_from":["Closed guard","Open guard","Mount"],"style_association":["Sport BJJ","IBJJF","All styles"]},{"id":7,"name":"Rear triangle choke","aka":["Back triangle","sankaku jime from back"],"category":"Submission","subcategory":"Choke","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Medium","related_techniques":["Rear naked choke","Back mount","Body triangle","Armbar from back"],"common_setups":["Back mount \u2192 opponent removes hook \u2192 throw leg over shoulder and lock triangle","Seatbelt \u2192 transition when RNC is defended","Body triangle \u2192 replace leg on shoulder side with triangle"],"primary_counters":["Immediately replace the hook before triangle locks","Posture up and drive forward","Grip the leg and stack"],"notable_practitioners":["Gordon Ryan","John Danaher","Craig Jones"],"notes":"Highly underutilized from back mount. Forces the opponent to deal with a second submission threat when defending RNC. Can be transitioned to armbar or omoplata if triangle is defended.","position_entered_from":["Back mount","Rear mount"],"style_association":["No-gi sport BJJ","Danaher Death Squad"]},{"id":8,"name":"Bow and arrow choke","aka":["Yumi jime","bow and arrow"],"category":"Submission","subcategory":"Choke","skill_level":"Intermediate","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Neck","risk_level":"Low","related_techniques":["Rear naked choke","Clock choke","Back mount gi","Collar choke"],"common_setups":["Back mount \u2192 cross collar grip \u2192 reach for near leg pants grip \u2192 extend body","Turtle \u2192 collar drag \u2192 take back \u2192 establish bow and arrow","Clock choke attempt \u2192 opponent turtles \u2192 transition to bow and arrow"],"primary_counters":["Block the collar grip immediately from back mount","Chin tuck and two-on-one the choking arm","Come to knees and hand fight the collar"],"notable_practitioners":["Roger Gracie","Bernardo Faria","Romulo Barral"],"notes":"One of the highest-percentage gi submissions. The pants grip at the knee amplifies the choke by twisting the opponent's spine while the collar cuts the carotid. Works when opponent is face-up or face-down.","position_entered_from":["Back mount gi","Turtle top gi"],"style_association":["Gi sport BJJ","IBJJF competition","Gracie Barra"]},{"id":9,"name":"Clock choke","aka":["Tokei jime","rolling clock choke"],"category":"Submission","subcategory":"Choke","skill_level":"Intermediate","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Neck","risk_level":"Low","related_techniques":["Bow and arrow choke","Turtle position","Back take from turtle"],"common_setups":["Opponent turtles \u2192 cross collar grip \u2192 walk around head like clock hands \u2192 pressure down","Side control \u2192 transition to turtle \u2192 establish collar grip \u2192 walk","Guard pass to turtle \u2192 immediate collar grab"],"primary_counters":["Immediately sit out or granby before grip secured","Grab the choking arm and create space","Roll away and come to guard"],"notable_practitioners":["Kron Gracie","Kyra Gracie","Ryo Chonan"],"notes":"Walk perpendicular to opponent's spine while driving the cross-collar grip into the mat. The name comes from the circular walking motion. Often sets up back take if opponent defends by sitting out.","position_entered_from":["Turtle top gi","Side control gi"],"style_association":["Gi sport BJJ","Traditional BJJ","Judo base BJJ"]},{"id":10,"name":"Baseball bat choke","aka":["Baseball choke","cross-grip collar choke"],"category":"Submission","subcategory":"Choke","skill_level":"Intermediate","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Neck","risk_level":"Low","related_techniques":["Bread cutter choke","Paper cutter choke","Side control gi"],"common_setups":["Side control \u2192 both hands grip collar in baseball bat orientation \u2192 swing hips over head","North-south \u2192 establish double collar grip \u2192 pull opponent into choke","Knee on belly \u2192 establish grip \u2192 transition over head"],"primary_counters":["Block the second hand from establishing the grip","Bridge and roll before hips are swung over","Grab the arms and prevent the hip swing"],"notable_practitioners":["Caio Terra","Paulo Miyao","Lucas Lepri"],"notes":"Both thumbs point in the same direction, like gripping a baseball bat. The finishing mechanics involve swinging hips over the opponent's head while pulling the collar. Can be finished from north-south without the hip swing.","position_entered_from":["Side control gi","Mount gi","North-south gi"],"style_association":["Gi sport BJJ","IBJJF competition"]},{"id":11,"name":"Ezekiel choke","aka":["Sode guruma jime","sleeve choke"],"category":"Submission","subcategory":"Choke","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Low","related_techniques":["Mount position","Arm triangle","Side control"],"common_setups":["Mount \u2192 thread sleeve through opponent's collar \u2192 grab own sleeve \u2192 squeeze","No-gi: forearm blade across throat \u2192 opposite hand grips choking wrist \u2192 squeeze","Guard bottom: Ezekiel from closed guard when opponent's posture is broken"],"primary_counters":["Frame against the elbow and create distance","Grab the sleeve grip and strip it","Bridge and roll before submission tightens"],"notable_practitioners":["Ezekiel Paraguass\u00fa","Bernardo Faria","Keenan Cornelius"],"notes":"Named after Brazilian national judo champion Ezekiel Paraguass\u00fa. Unique in that it can be applied from inside closed guard (bottom player choking the top player). The no-gi version uses the forearm blade across the throat.","position_entered_from":["Mount","Guard","Side control"],"style_association":["Sport BJJ","Self-defense","MMA"]},{"id":12,"name":"Loop choke","aka":["Collar drag choke","loop"],"category":"Submission","subcategory":"Choke","skill_level":"Intermediate","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Neck","risk_level":"Low","related_techniques":["Collar drag","Closed guard gi","Spider guard"],"common_setups":["Collar drag motion \u2192 pull collar while stepping to side \u2192 loop around neck","Standing \u2192 opponent reaches \u2192 loop collar over head","Open guard \u2192 opponent postures \u2192 establish collar loop"],"primary_counters":["Posture up immediately when collar is grabbed","Two-on-one the gripping arm","Step to the collar grip side"],"notable_practitioners":["Caio Terra","Michael Langhi","Cobrinha"],"notes":"The collar creates a loop around the neck \u2014 pulling the lapel tightens the noose. Often catches opponents who are used to posturing up against standard collar grips. Works well as a reaction to posturing attempts.","position_entered_from":["Closed guard gi","Open guard gi","Standing gi"],"style_association":["Gi sport BJJ","Collar-sleeve guard systems"]},{"id":13,"name":"Von Flue choke","aka":["Von Flue","VF choke"],"category":"Submission","subcategory":"Choke","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Medium","related_techniques":["Guillotine choke","Arm-in guillotine","Side control","Sprawl"],"common_setups":["Side control \u2192 opponent attacks arm-in guillotine \u2192 flatten out \u2192 drive shoulder into neck","Sprawl \u2192 opponent locks guillotine \u2192 post on mat \u2192 shoulder into carotid"],"primary_counters":["Use standard guillotine, not arm-in, to prevent this counter","Release guillotine and recover guard","Switch to headlock position"],"notable_practitioners":["Jason Von Flue","Josh Thomson"],"notes":"A counter to the arm-in guillotine. When opponent locks an arm-in guillotine from bottom, top player flattens out and drives the point of their shoulder into the opponent's carotid. The opponent's own grip tightens the choke on themselves.","position_entered_from":["Side control top","Sprawl"],"style_association":["MMA","No-gi submission wrestling"]},{"id":14,"name":"Peruvian necktie","aka":["Peruvian necktie"],"category":"Submission","subcategory":"Choke","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"High","related_techniques":["Anaconda choke","D'Arce choke","Guillotine choke","Japanese necktie"],"common_setups":["Front headlock \u2192 thread arm under armpit like anaconda \u2192 step leg over back \u2192 pull up","Anaconda grip established \u2192 step leg over back \u2192 rotate and crank","Opponent turtles \u2192 lock front headlock \u2192 swing leg over"],"primary_counters":["Fight the front headlock before it is established","Roll toward opponent before leg steps over","Posture up and drive forward"],"notable_practitioners":["Tony Ferguson","Eddie Bravo","Eddie Cummings"],"notes":"Combines elements of the anaconda with a leg-over-the-back finish, creating both choke and neck crank pressure. Classified as high risk because it loads the cervical spine. Tap early \u2014 injury can occur before pain in some cases.","position_entered_from":["Front headlock","Turtle top"],"style_association":["No-gi submission wrestling","MMA"]},{"id":15,"name":"Japanese necktie","aka":["Twister side control choke","Japanese necktie"],"category":"Submission","subcategory":"Choke","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"High","related_techniques":["Peruvian necktie","Anaconda choke","Twister"],"common_setups":["Turtle top \u2192 front headlock \u2192 step leg across back \u2192 fall to side and crank","Transition from guillotine attempt when opponent turtles","Anaconda grip \u2192 leg over back \u2192 fall away rather than forward"],"primary_counters":["Hand fight the headlock setup","Sit out immediately","Post foot and stand before leg steps over"],"notable_practitioners":["Eddie Bravo","Tony Ferguson"],"notes":"Related to Peruvian necktie but fallen to the opposite side. Has elements of neck crank and is considered high-risk. Some rulesets restrict or ban due to cervical spine loading.","position_entered_from":["Turtle top","Front headlock"],"style_association":["No-gi submission wrestling","10th Planet"]},{"id":16,"name":"North-south choke","aka":["NS choke","kata gatame variant"],"category":"Submission","subcategory":"Choke","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Medium","related_techniques":["North-south position","Kimura","Arm triangle","D'Arce choke"],"common_setups":["North-south \u2192 swim near arm under neck \u2192 gable grip or S-grip \u2192 squeeze chest to chest","Transition from side control by walking to NS","Kimura attempt \u2192 opponent defends \u2192 transition to NS choke"],"primary_counters":["Frame under chin before position is established","Bridge and granby roll","Walk hips out and recover guard"],"notable_practitioners":["Marcelo Garcia","Gordon Ryan","Neil Melanson"],"notes":"The arm threading under the neck combined with body weight creates the choke. Chest-to-chest pressure is essential \u2014 the opponent's shoulder does the work on one side of the neck. Often set up from kimura attempts.","position_entered_from":["North-south position","Side control"],"style_association":["No-gi sport BJJ","Wrestling-base BJJ"]},{"id":17,"name":"Arm triangle choke","aka":["Head and arm choke","kata gatame"],"category":"Submission","subcategory":"Choke","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Low","related_techniques":["Triangle choke","Mount position","D'Arce choke","Anaconda choke"],"common_setups":["Mount \u2192 push one arm across face \u2192 drop head to mat on trapped arm side \u2192 triangle with arms","Side control \u2192 swim arm under neck \u2192 trap arm across face \u2192 walk to mount side","Half guard \u2192 underhook battle \u2192 thread arm under neck"],"primary_counters":["Keep arms close to body \u2014 never let one arm get isolated","Bridge and roll toward the trapped arm","Posture and pull arm free before the triangle locks"],"notable_practitioners":["Roger Gracie","Rickson Gracie","Demian Maia"],"notes":"The arm triangle is the arm-based version of the triangle \u2014 the trapped arm's shoulder provides one side of the choke and the arm triangle provides the other. Must move to the non-trapped arm side to finish efficiently.","position_entered_from":["Mount","Side control","Half guard top"],"style_association":["All styles","Traditional BJJ","MMA"]},{"id":18,"name":"Paper cutter choke","aka":["Paper cutter","modified cross collar"],"category":"Submission","subcategory":"Choke","skill_level":"Intermediate","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Neck","risk_level":"Low","related_techniques":["Baseball bat choke","Bread cutter choke","Side control gi"],"common_setups":["Side control \u2192 far collar deep grip \u2192 near collar shallow grip \u2192 scissor hands","Half guard top \u2192 underhook side \u2192 far collar \u2192 near lapel \u2192 scissor finish","Knee on belly \u2192 drop to side control \u2192 establish paper cutter grips"],"primary_counters":["Block the deep collar grip","Bridge and roll before grips established","Chin tuck aggressively"],"notable_practitioners":["Bernardo Faria","Xande Ribeiro"],"notes":"Both hands grip the collar in a scissoring action \u2014 one deep, one shallow \u2014 and the cutting motion of the hands creates the choke. Very effective when the opponent is defending other attacks and their collar is accessible.","position_entered_from":["Side control gi","Half guard top gi"],"style_association":["Gi sport BJJ","IBJJF competition"]},{"id":19,"name":"Bread cutter choke","aka":["Bread cutter","modified gi choke"],"category":"Submission","subcategory":"Choke","skill_level":"Intermediate","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Neck","risk_level":"Low","related_techniques":["Paper cutter choke","Baseball bat choke","Side control gi"],"common_setups":["Side control \u2192 far hand cross collar \u2192 near hand blade of wrist across neck \u2192 squeeze","Mount \u2192 same grips as paper cutter but with more body weight","Transition from failed baseball bat choke"],"primary_counters":["Wrist control before blade is established","Bridging to create space","Chin tuck"],"notable_practitioners":["Keenan Cornelius","Caio Terra"],"notes":"The blade of the wrist acts as a cutting edge across the carotid while the deep collar grip reinforces the pressure. Less common than paper cutter but effective when opponent is defending with chin down.","position_entered_from":["Side control gi","Mount gi","Half guard top gi"],"style_association":["Gi sport BJJ"]},{"id":20,"name":"Twister","aka":["Twister choke","rodillo"],"category":"Submission","subcategory":"Choke","skill_level":"Elite","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only","body_target":"Spine","risk_level":"High","related_techniques":["Truck position","Back mount","Peruvian necktie","Truck roll"],"common_setups":["Truck position \u2192 establish twister hooks \u2192 reach over shoulder for chin \u2192 crank","Back mount \u2192 transition to truck \u2192 twister hooks \u2192 finish","Wrestler's guillotine drill \u2192 twister entry"],"primary_counters":["Never allow the truck position to be established","Hand fight the over-shoulder grip","Immediately defend before hooks are set"],"notable_practitioners":["Eddie Bravo","Shinya Aoki","Ryan Hall"],"notes":"Spinal rotation submission \u2014 not purely a choke but involves twisting the spine while applying chin pressure. Illegal in IBJJF as a spinal lock. Eddie Bravo famously submitted Royler Gracie with this at ADCC 2003. Very rare in high-level competition.","position_entered_from":["Truck position","Twister hook position"],"style_association":["10th Planet system","Eddie Bravo system"]},{"id":21,"name":"Gogoplata","aka":["Gogoplata","shin choke"],"category":"Submission","subcategory":"Choke","skill_level":"Elite","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Low","related_techniques":["Rubber guard","Mission control","Triangle choke","Omoplata"],"common_setups":["Rubber guard \u2192 mission control \u2192 New York \u2192 shoot shin across throat \u2192 pull head down","Closed guard \u2192 extreme flexibility \u2192 shoot shin across \u2192 pull head","Inverted guard \u2192 opponent passes \u2192 roll and shoot leg"],"primary_counters":["Posture up aggressively before shin reaches throat","Stack opponent","Strip the shin grip and smash pass"],"notable_practitioners":["Eddie Bravo","Shinya Aoki","Nick Diaz"],"notes":"Requires exceptional hip flexibility to execute consistently. The shin bone presses across the carotid arteries. More of a positional system endpoint (rubber guard) than a standalone technique. Rarely seen in competition due to flexibility requirements.","position_entered_from":["Rubber guard","Guard bottom","Inverted guard"],"style_association":["10th Planet system","Rubber guard system"]},{"id":22,"name":"Collar choke","aka":["Cross collar choke","Juji jime"],"category":"Submission","subcategory":"Choke","skill_level":"Beginner","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Neck","risk_level":"Low","related_techniques":["Bow and arrow choke","Loop choke","Closed guard gi","Mount gi"],"common_setups":["Closed guard \u2192 break posture \u2192 deep cross grip \u2192 second hand deep grip \u2192 pull and crunch","Mount \u2192 establish deep collar grips \u2192 sit up and pull \u2192 squeeze elbows together","Back mount \u2192 reach for cross collar \u2192 second hand reinforces \u2192 squeeze"],"primary_counters":["Posture up immediately to deny collar access","Two-on-one grip strip","Chin tuck aggressively and bridge"],"notable_practitioners":["Roger Gracie","Rickson Gracie","Royler Gracie"],"notes":"One of the foundational gi submissions. Both hands grip inside the collar with thumbs pointing in. Pulling the elbows toward the mat while crunching forward creates the choke. Roger Gracie won multiple world titles finishing with this from mount.","position_entered_from":["Closed guard gi","Mount gi","Back mount gi"],"style_association":["Traditional BJJ","Gi sport BJJ","Gracie academy"]},{"id":23,"name":"Wrist lock (choke variant)","aka":["Omoplata choke transition"],"category":"Submission","subcategory":"Choke","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Neck","risk_level":"Low","related_techniques":["Triangle choke","Armbar"],"common_setups":["Triangle locked \u2192 opponent tucks chin \u2192 shoot arm over opposite shoulder for armbar \u2192 transition to choke component"],"primary_counters":["Tap to the triangle before secondary attacks are needed","Posture and stack"],"notable_practitioners":[],"notes":"More of a transitional finish than a standalone technique. Used when the primary triangle is defended with a strong chin tuck.","position_entered_from":["Triangle choke","Guard bottom"],"style_association":["Sport BJJ"]},{"id":24,"name":"Armbar","aka":["Juji gatame","cross armbar"],"category":"Submission","subcategory":"Joint lock","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Elbow","risk_level":"High","related_techniques":["Triangle choke","Omoplata","Kimura","Guard bottom","Mount"],"common_setups":["Guard \u2192 push arm across \u2192 leg over head \u2192 hips up \u2192 extend","Mount \u2192 step over head \u2192 control arm \u2192 fall back","Side control \u2192 near arm isolated \u2192 step over and fall"],"primary_counters":["Stack and posture up \u2192 walk around","Hitchhiker escape: roll toward thumb and spin","Grab own lapel or hand to delay \u2192 turn into opponent"],"notable_practitioners":["Ronda Rousey","Fabricio Werdum","Rodolfo Vieira"],"notes":"The most fundamental joint lock in BJJ. Hyperextends the elbow joint. Hips must be on the elbow side of the arm \u2014 not the wrist. Thumbs pointing up = arm is in. Flying armbar is a high-risk high-reward standing variation. Tap before full extension \u2014 elbow pops fast.","position_entered_from":["Guard bottom","Mount","Side control"],"style_association":["All styles","Judo base BJJ","Sport BJJ"]},{"id":25,"name":"Kimura","aka":["Gyaku ude garami","figure-four shoulder lock"],"category":"Submission","subcategory":"Joint lock","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Shoulder","risk_level":"High","related_techniques":["Americana","Omoplata","North-south choke","Half guard top","Kimura trap system"],"common_setups":["Guard \u2192 opponent posts arm \u2192 figure-four grip \u2192 sit up and rotate arm behind back","Side control \u2192 near arm isolated \u2192 figure-four \u2192 walk toward head","North-south \u2192 both hands on near arm \u2192 figure-four \u2192 rotate"],"primary_counters":["Grab own belt or thigh immediately when isolated (kimura defense grip)","Roll through toward opponent","Posture and pull elbow down before figure-four is locked"],"notable_practitioners":["Masahiko Kimura","Gordon Ryan","Marcelo Garcia"],"notes":"Named after Masahiko Kimura who submitted H\u00e9lio Gracie in 1951. Internal shoulder rotation submission. Finish: figure-four grip, drive elbow toward head, rotate hand toward the back. The kimura grip is foundational to many modern systems \u2014 it controls the arm for both submissions and positional tran","position_entered_from":["Guard bottom","Side control top","North-south"],"style_association":["All styles","Wrestling-base BJJ","Half guard systems"]},{"id":26,"name":"Americana","aka":["Ude garami","figure-four shoulder lock (external)"],"category":"Submission","subcategory":"Joint lock","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Shoulder","risk_level":"High","related_techniques":["Kimura","Armbar","Mount position","Side control"],"common_setups":["Mount \u2192 push arm to mat at 90 degrees \u2192 figure-four \u2192 sweep arm toward their hip","Side control \u2192 near arm isolated on mat \u2192 figure-four \u2192 rotate toward feet","Half guard top \u2192 flatten opponent \u2192 near arm \u2192 figure-four"],"primary_counters":["Keep elbows glued to body \u2014 never let arm go flat","Grab your own lapel or hand before figure-four is locked","Bridge and roll to relieve pressure"],"notable_practitioners":["Royce Gracie","Demian Maia"],"notes":"External shoulder rotation \u2014 opposite direction to kimura. Classic beginner technique but effective at all levels when opponent's arm is flat on the mat. The arm must form an L-shape (90 degrees at elbow) for proper mechanics. Often transitions to kimura if opponent rolls.","position_entered_from":["Mount","Side control top","Half guard top"],"style_association":["Traditional BJJ","Self-defense","All styles"]},{"id":27,"name":"Omoplata","aka":["Ashi sankaku garami","shoulder from guard"],"category":"Submission","subcategory":"Joint lock","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Shoulder","risk_level":"Medium","related_techniques":["Triangle choke","Armbar","Spider guard","Gogoplata","Sweep from omoplata"],"common_setups":["Spider guard \u2192 pull one arm \u2192 shoot leg over shoulder","Triangle attempt defended \u2192 turn to side and swing leg over","Butterfly guard \u2192 opponent underhooks \u2192 sit out and omoplata"],"primary_counters":["Roll forward before sitting out","Posture up and stack before leg clears the arm","Stand up out of omoplata"],"notable_practitioners":["Cobrinha","Rafael Mendes","Rubens Charles"],"notes":"Leg traps the opponent's arm behind them and shoulder lock is applied by sitting up and driving their wrist toward their hip. Highly versatile \u2014 functions as a sweep, submission, and back take entry. If opponent rolls forward, follow into the roll and maintain control to take the back.","position_entered_from":["Guard bottom","Spider guard","Inverted guard"],"style_association":["Sport BJJ","Guard systems","All styles"]},{"id":28,"name":"Wrist lock","aka":["Kote gaeshi","wristlock"],"category":"Submission","subcategory":"Joint lock","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All (restricted in some IBJJF divisions)","body_target":"Wrist","risk_level":"High","related_techniques":["Armbar","Kimura","Spider guard"],"common_setups":["Any grip \u2014 bend wrist inward (toward forearm) beyond natural range","Spider guard \u2192 bend the foot-controlled wrist","Mount \u2192 opponent pushes on face \u2192 grab the pushing hand and bend"],"primary_counters":["Keep wrists straight and never post with a bent wrist","Tuck chin and pull arm to body immediately","Release the pushing frame"],"notable_practitioners":["Caio Terra","Paulo Miyao","Keenan Cornelius"],"notes":"Illegal at white belt in IBJJF \u2014 allowed from blue belt up. Can happen accidentally when opponent posts on a bent wrist. Highly effective as a counter to frames and pushes. Injury occurs extremely fast \u2014 must know to tap early. Sometimes applied opportunistically from spider guard.","position_entered_from":["Guard bottom","Mount","Side control"],"style_association":["Sport BJJ","Judo base BJJ"]},{"id":29,"name":"Straight armlock","aka":["Ude garami straight","standing armbar"],"category":"Submission","subcategory":"Joint lock","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Elbow","risk_level":"High","related_techniques":["Armbar","Kimura","Americana"],"common_setups":["Grip opponent's arm at wrist and push straight elbow hyperextension upward","Sprawl \u2192 opponent shoots single \u2192 straighten arm \u2192 hyperextend over thigh"],"primary_counters":["Bend the elbow immediately","Spin to face opponent","Duck under"],"notable_practitioners":["Bas Rutten"],"notes":"Straight arm hyperextension in any plane. Less common as a standalone submission but appears as a counter to wrestling shots and in clinch situations.","position_entered_from":["Standing","Side control","Guard bottom"],"style_association":["Wrestling-base BJJ","Self-defense","Judo"]},{"id":30,"name":"Shoulder lock (tarikoplata)","aka":["Tarikoplata","mounted omoplata"],"category":"Submission","subcategory":"Joint lock","skill_level":"Elite","gi_nogi":"Both","ruleset_legality":"All","body_target":"Shoulder","risk_level":"High","related_techniques":["Omoplata","Kimura","Armbar","Side control"],"common_setups":["Side control \u2192 arm isolated \u2192 thread leg over arm like omoplata from top \u2192 sit up and torque","Mount \u2192 opponent defends with framing arm \u2192 leg over arm \u2192 tarikoplata lock"],"primary_counters":["Keep elbows in and never let arm straighten","Grab own leg to prevent the leg thread"],"notable_practitioners":["Tarik Hopstock","Garry Tonon"],"notes":"Named after Tarik Hopstock who popularized it. Applied from top positions using the leg to create the omoplata-like leverage. Very modern technique with limited defense understanding in the broader community.","position_entered_from":["Side control","Mount","Back mount"],"style_association":["Modern no-gi sport BJJ"]},{"id":31,"name":"Bicep slicer","aka":["Bicep crusher","arm crush"],"category":"Submission","subcategory":"Joint lock","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only (banned in IBJJF until brown/black belt)","body_target":"Elbow","risk_level":"High","related_techniques":["Armbar","Triangle","Calf slicer"],"common_setups":["Triangle \u2192 arm not fully through \u2192 knee jams into bicep as compression","Armbar setup \u2192 arm trapped at angle \u2192 knee/forearm into bicep","Side control \u2192 arm isolated \u2192 knee into bicep"],"primary_counters":["Tap early \u2014 injury can happen suddenly","Keep arms fully extended in danger positions","Pull arm free before compression is applied"],"notable_practitioners":["Eddie Cummings","Craig Jones"],"notes":"Compression lock \u2014 the bone or knee acts as a fulcrum against the soft tissue of the bicep and elbow. Illegal at lower IBJJF belt levels. Injury can occur before significant pain \u2014 tap quickly.","position_entered_from":["Guard bottom","Mount","Side control"],"style_association":["Submission only","ADCC-focused"]},{"id":32,"name":"Calf slicer","aka":["Calf crusher","bicep slicer for legs"],"category":"Submission","subcategory":"Leg lock","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only (restricted IBJJF)","body_target":"Knee","risk_level":"High","related_techniques":["Bicep slicer","Heel hook","Kneebar","Single leg X"],"common_setups":["SLX \u2192 opponent postures \u2192 thread leg through and compress calf","Turtle attack \u2192 leg thread between legs \u2192 sit back and squeeze","50/50 \u2192 transition when opponent straightens leg"],"primary_counters":["Tap early \u2014 very high injury potential","Keep legs bent and active","Prevent leg thread before it is established"],"notable_practitioners":["Eddie Cummings","Geo Martinez"],"notes":"Compression of the calf against the knee joint. Very fast injury potential \u2014 the fibula and tibia can be compressed before significant pain signals. Illegal in IBJJF at most belt levels. Frequently appears in no-gi submission-only events.","position_entered_from":["Guard top","Leg entanglements","Single leg X"],"style_association":["No-gi submission wrestling","Leg lock systems"]},{"id":33,"name":"Heel hook","aka":["Inside heel hook (IHH)","outside heel hook (OHH)"],"category":"Submission","subcategory":"Leg lock","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only (outside heel hook banned IBJJF; inside legal brown/black)","body_target":"Knee","risk_level":"High","related_techniques":["Ashi garami","Kneebar","Toehold","Saddle position","50/50"],"common_setups":["Ashi garami \u2192 cup the heel \u2192 rotate toward your hip (inside)","Outside ashi \u2192 heel hook cup \u2192 rotate away from opponent (outside)","50/50 \u2192 inside heel hook from equal position"],"primary_counters":["Never straighten the trapped leg \u2014 keep knee bent","Heel hook defense: step over and re-shell","Knee shield to prevent ashi entry"],"notable_practitioners":["Gordon Ryan","Eddie Cummings","Craig Jones"],"notes":"Rotates the knee joint beyond its natural range of motion. Inside heel hook rotates inward (medial); outside heel hook rotates outward (lateral) and is generally considered more dangerous. Injury to the ACL, MCL, and meniscus can occur very quickly \u2014 tap immediately when feeling pressure. The Danahe","position_entered_from":["Ashi garami","Outside ashi","50/50"],"style_association":["Danaher Death Squad","Leg lock systems","ADCC-focused"]},{"id":34,"name":"Kneebar","aka":["Hiza hishigi","knee bar"],"category":"Submission","subcategory":"Leg lock","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only (banned most IBJJF divisions)","body_target":"Knee","risk_level":"High","related_techniques":["Heel hook","Toehold","Ashi garami","Calf slicer"],"common_setups":["Guard pass attempt \u2192 opponent kicks \u2192 step over leg \u2192 armbar mechanics on the knee","50/50 \u2192 transition from heel hook \u2192 straighten and kneebar","Standing \u2192 catch a kick \u2192 kneebar mechanics"],"primary_counters":["Keep knee bent \u2014 never straighten the trapped leg","Heel of the trapped leg points toward opponent","Tuck chin and roll toward opponent"],"notable_practitioners":["Ryan Hall","Craig Jones","Lachlan Giles"],"notes":"Hyperextends the knee \u2014 same mechanics as an armbar but applied to the leg. The hips drive the knee past its natural extension. Injury to the PCL and ACL can occur. Must straighten the leg to finish \u2014 keeping knee bent is the primary defense.","position_entered_from":["Guard passing","Leg entanglements","Open guard"],"style_association":["ADCC-focused","Submission only","Leg lock systems"]},{"id":35,"name":"Toehold","aka":["Ashi kansetsu","foot lock (toehold)"],"category":"Submission","subcategory":"Leg lock","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only (restricted IBJJF)","body_target":"Ankle","risk_level":"High","related_techniques":["Heel hook","Ankle lock","Kneebar","Ashi garami"],"common_setups":["Leg entanglement \u2192 figure-four grip on foot \u2192 rotate the foot away from opponent","50/50 \u2192 switch from heel hook to toehold when opponent defends","Outside ashi \u2192 reach for top of foot \u2192 figure-four \u2192 twist"],"primary_counters":["Rotate the body in the same direction as the toehold to relieve pressure","Keep ankle flexed \u2014 never let foot be isolated and extended","Prevent the figure-four grip"],"notable_practitioners":["Dean Lister","Craig Jones","Garry Tonon"],"notes":"Figure-four grip on the foot rotates the ankle and loads the ligaments of the ankle and knee. Different injury pathway from heel hook \u2014 loads the medial structures of the knee from the other direction. Knee injury is the main risk, not ankle injury as name implies.","position_entered_from":["Leg entanglements","50/50","Ashi garami"],"style_association":["Leg lock systems","ADCC-focused","No-gi submission wrestling"]},{"id":36,"name":"Ankle lock","aka":["Straight ankle lock","Achilles lock"],"category":"Submission","subcategory":"Leg lock","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All (with conditions \u2014 IBJJF allows from blue belt no-gi)","body_target":"Ankle","risk_level":"Medium","related_techniques":["Heel hook","Toehold","Kneebar","Ashi garami"],"common_setups":["Ashi garami \u2192 blade of forearm under Achilles \u2192 squeeze and hip extension","Guard passing \u2192 opponent kicks out \u2192 catch ankle and lock","Single leg X \u2192 opponent defends heel hook \u2192 transition to ankle lock"],"primary_counters":["Sit up and engage with the leg","Turn hips toward opponent","Knee line defense: protect the knee before ankle"],"notable_practitioners":["Dean Lister","Masakazu Imanari","Nicky Rodriguez"],"notes":"The most beginner-accessible leg lock. The blade of the forearm sits on the Achilles tendon while hip extension levers the ankle. Often a gateway submission that teaches the mechanics of leg entanglements. Heel hooks are the more dangerous follow-up when ankle lock is defended.","position_entered_from":["Guard passing","Leg entanglements","Ashi garami"],"style_association":["All styles","Leg lock systems","No-gi BJJ"]},{"id":37,"name":"Estima lock","aka":["Top foot lock","Estima lock"],"category":"Submission","subcategory":"Leg lock","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only","body_target":"Ankle","risk_level":"High","related_techniques":["Ankle lock","Toehold","Torreando pass"],"common_setups":["Opponent uses foot to push hip \u2192 reach and grab top of foot \u2192 fold foot toward shin","Torreando pass attempt \u2192 opponent frames with foot \u2192 grab top \u2192 crank"],"primary_counters":["Never use the top of the foot to frame \u2014 use the shin or knee","Remove the foot before grip is established","Rotate toward opponent"],"notable_practitioners":["Victor Estima","Braulio Estima"],"notes":"Named after Victor Estima. Applied to the top of the foot when opponent posts with the dorsum of the foot. Folds the foot toward the shin, loading the top of the ankle. Happens very fast \u2014 injury can occur before opponent realizes the position is dangerous.","position_entered_from":["Guard passing","Leg entanglement","Open guard"],"style_association":["Sport BJJ","No-gi submission only"]},{"id":38,"name":"Inside heel hook","aka":["IHH","ashi no hiza hishigi medial"],"category":"Leg Entanglement","subcategory":"Leg lock","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only (IBJJF brown/black no-gi only)","body_target":"Knee","risk_level":"High","related_techniques":["Outside heel hook","Ashi garami","Kneebar","Toehold","Saddle position"],"common_setups":["Ashi garami \u2192 armpit grips heel \u2192 rotate elbow toward ceiling (internal rotation)","Honey hole \u2192 more powerful inside heel hook due to dominant position","50/50 \u2192 inside heel hook from equal leg entanglement"],"primary_counters":["Heel hook defense: step over the attacking leg with the free leg","Never rotate away \u2014 rotate your whole body toward opponent instead","Keep knee bent and engaged"],"notable_practitioners":["Gordon Ryan","Eddie Cummings","Nicky Ryan"],"notes":"Medial rotation of the knee. The heel is cupped in the armpit and the elbow rotates toward the ceiling, creating internal rotation at the knee. ACL, MCL, and meniscus are all at risk. The Danaher system emphasizes the importance of understanding knee line \u2014 if the knee can't rotate, the ankle drives","position_entered_from":["Ashi garami","Single leg X","Honey hole / saddle"],"style_association":["Danaher Death Squad","Leg lock systems","ADCC-focused"]},{"id":39,"name":"Outside heel hook","aka":["OHH","ashi no hiza hishigi lateral"],"category":"Leg Entanglement","subcategory":"Leg lock","skill_level":"Elite","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only (banned IBJJF at all levels)","body_target":"Knee","risk_level":"High","related_techniques":["Inside heel hook","Ashi garami","Kneebar","50/50"],"common_setups":["Outside ashi \u2192 cup heel \u2192 rotate elbow away from opponent (external rotation)","50/50 \u2192 opponent turns away \u2192 transition to outside heel hook","Front headlock \u2192 opponent turtles \u2192 sit to outside ashi \u2192 OHH"],"primary_counters":["Straightening is safer than bending for OHH defense","Keep heel pointing toward opponent","Prevent outside ashi control from being established"],"notable_practitioners":["Gordon Ryan","Nicky Rod","Craig Jones"],"notes":"External rotation of the knee \u2014 generally considered more dangerous than inside heel hook. The LCL, PCL, and posterolateral corner are at risk. Banned in IBJJF at all levels due to injury severity. Gordon Ryan has finished numerous elite-level opponents with this technique.","position_entered_from":["Outside ashi","50/50","Reverse ashi"],"style_association":["Danaher Death Squad","Leg lock systems","ADCC elite competition"]},{"id":40,"name":"Closed guard","aka":["Full guard","guard"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Hip bump sweep","Scissor sweep","Triangle choke","Armbar","Kimura","Collar choke","Guillotine"],"common_setups":["Pull guard from standing","Opponent passes to half \u2014 re-close legs","Sprawl defense \u2014 lock legs around waist"],"primary_counters":["Stand up to break guard","Elbow-knee pass","Stack pass \u2014 posture up and stack"],"notable_practitioners":["Rickson Gracie","Roger Gracie","Demian Maia"],"notes":"The foundational BJJ position. Legs locked behind opponent's back, controlling posture and preventing standing. Three primary threats from closed guard: break posture for chokes/sweeps, create distance for triangles/armbars, or use underhook for sweeps. Losing effectiveness as game evolves toward op","position_entered_from":["Any bottom position","Takedown defense","Back taken \u2014 legs lock up"],"style_association":["Traditional BJJ","Self-defense","MMA"]},{"id":41,"name":"Half guard","aka":["Half guard","half mount bottom"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Deep half guard","Z-guard / knee shield","Dogfight","Half guard sweep","Lockdown","Waiter sweep"],"common_setups":["Closed guard \u2192 opponent passes one leg \u2192 lock remaining leg","Side control escape \u2192 knee shield to half guard","Takedown defense \u2014 catch one leg"],"primary_counters":["Knee slice pass","Smash pass","Tilt pass to side control"],"notable_practitioners":["Marcelo Garcia","Tom DeBlass","Neil Melanson"],"notes":"One leg trapped between opponent's legs. Foundation for a vast number of sub-systems: deep half, Z-guard, lockdown (10th Planet), dogfight/WT half. Underhook battle is the central conflict \u2014 who gets the underhook determines who attacks.","position_entered_from":["Closed guard \u2014 one leg released","Guard pass defense","Any bottom position"],"style_association":["All styles","Wrestling-base BJJ"]},{"id":42,"name":"Butterfly guard","aka":["Ashi garami guard","hook guard"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Butterfly sweep","X-guard","Arm drag to back","Butterfly guard pass","Single leg X"],"common_setups":["Sit up with hooks under opponent's thighs","Transition from closed guard when opponent creates distance","Pull guard to seated butterfly position"],"primary_counters":["Smash the hooks to the mat (leg drag)","Stay low and don't allow hooks to be inserted","Backstep pass \u2014 step around hooks"],"notable_practitioners":["Marcelo Garcia","Jeff Glover","Lucas Lepri"],"notes":"Hooks under opponent's inner thighs from seated position. Primary weapon is the butterfly sweep \u2014 using the hooks to off-balance and roll. Marcelo Garcia's system built around butterfly guard is perhaps the most refined in BJJ. Arm drags to the back are equally important from this position.","position_entered_from":["Seated open guard","Half guard transition","Open guard"],"style_association":["No-gi BJJ","Wrestling-base BJJ","Marcelo Garcia system"]},{"id":43,"name":"X-guard","aka":["Ashi garami double hook","X-guard"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Butterfly guard","Single leg X","X-guard sweep","Ashi garami"],"common_setups":["Butterfly guard \u2192 hook drops under one thigh \u2192 other leg hooks over top \u2192 X formed","Single leg taken \u2192 drop to X-guard","SLX transition \u2192 second hook inserted"],"primary_counters":["Jump over the hook","Knee cut through the hooks","Backstep to remove hooks"],"notable_practitioners":["Marcelo Garcia","Rafael Mendes","Bernardo Faria"],"notes":"Two hooks control one leg from below \u2014 one under the thigh, one over the thigh. Creates a powerful mechanical advantage for sweeping. The X-guard sweep tilts opponent backward while the guard player extends. Natural entry point to single leg X and ashi garami for leg lock systems.","position_entered_from":["Butterfly guard","Single leg takedown defense","Half guard"],"style_association":["Modern sport BJJ","Marcelo Garcia system","Leg lock entries"]},{"id":44,"name":"Spider guard","aka":["Spider guard","sleeve-foot guard"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Full body","risk_level":"Low","related_techniques":["Triangle from spider","Omoplata from spider","Lasso guard","Collar-sleeve guard"],"common_setups":["Grip both sleeves \u2192 place feet in biceps/elbows \u2192 extend legs to control posture","Sit up guard \u2192 grab sleeves \u2192 place feet on biceps","Recover to open guard \u2192 establish sleeve grips first"],"primary_counters":["Push knees to mat to kill guard","Backstep \u2014 free one bicep \u2192 pass","Torreando: grab pants \u2192 remove feet"],"notable_practitioners":["Cobrinha","Rafael Mendes","Lucas Lepri"],"notes":"Sleeve grips with feet in biceps create extreme control of posture and arm positioning. Feet on biceps extend to off-balance; feet on hips control distance. Highly effective in gi competition but non-transferable to no-gi. Requires strong grip strength and hip flexibility.","position_entered_from":["Open guard gi","Closed guard opening"],"style_association":["Gi sport BJJ","IBJJF competition"]},{"id":45,"name":"De La Riva guard","aka":["DLR","de la riva"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Berimbolo","Reverse DLR","DLR sweep","Back take from DLR","Kiss of the dragon"],"common_setups":["Opponent stands \u2192 inside hook on lead leg from outside \u2192 collar or ankle grip","Open guard \u2192 step in \u2192 hook around outside of lead leg","Guard recovery from half \u2192 insert DLR hook"],"primary_counters":["Torreando pass","Knee cut \u2014 drive through the hook","Long step pass"],"notable_practitioners":["Ricardo De La Riva","Rafael Mendes","Leandro Lo"],"notes":"Ricardo De La Riva developed this system in the 1980s. The hook wraps the outside of the opponent's lead leg from the inside. Foundation for the modern sport BJJ back-take system \u2014 especially the berimbolo. Reverse DLR mirrors this on the inside leg.","position_entered_from":["Open guard","Standing guard recovery"],"style_association":["Modern sport BJJ","IBJJF gi competition"]},{"id":46,"name":"Reverse De La Riva guard","aka":["RDLR","reverse DLR"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["De La Riva guard","Single leg X","Ashi garami","RDLR sweep","Leg lock entries from RDLR"],"common_setups":["DLR hook \u2192 opponent steps around \u2192 hook switches to inside","Open guard \u2192 inside hook on lead leg","Standing recovery \u2192 insert RDLR hook"],"primary_counters":["Headquarters pass","Leg drag","Long step to side control"],"notable_practitioners":["John Danaher","Gordon Ryan","Rafael Mendes"],"notes":"Mirror of DLR \u2014 hook is on the inside of the lead leg rather than outside. Primary entry point for the Danaher leg lock system \u2014 RDLR transitions naturally into single leg X (ashi garami), which opens heel hooks. Also used as a sweep guard.","position_entered_from":["Open guard","DLR \u2014 opponent steps around hook"],"style_association":["Modern sport BJJ","Danaher leg lock entries"]},{"id":47,"name":"Lasso guard","aka":["Lasso","sleeve wrap guard"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Full body","risk_level":"Low","related_techniques":["Spider guard","Worm guard","Triangle from lasso","Omoplata from lasso","Collar-sleeve guard"],"common_setups":["Spider guard \u2192 thread one leg through sleeve grip \u2192 wrap around arm like a lasso","Open guard \u2192 grip sleeve \u2192 swing leg over and through","Collar-sleeve \u2192 convert one grip to lasso"],"primary_counters":["Break the sleeve grip before lasso is established","Step over the lasso leg","Backstep pass"],"notable_practitioners":["Keenan Cornelius","Caio Terra","Bruno Malfacine"],"notes":"The leg wraps around the opponent's arm inside the sleeve grip, creating a powerful hook that is difficult to remove. Provides strong control for triangles and omoplatas. Foundation for Keenan Cornelius's lapel guard systems including worm guard.","position_entered_from":["Spider guard","Open guard gi"],"style_association":["Gi sport BJJ","IBJJF competition"]},{"id":48,"name":"Worm guard","aka":["Worm guard","lapel guard"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Elite","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Full body","risk_level":"Low","related_techniques":["Lasso guard","De La Riva guard","Squid guard","Reverse worm guard"],"common_setups":["Lasso guard \u2192 grab opponent's own lapel \u2192 thread under their leg \u2192 back to guard","DLR \u2192 reach for lapel \u2192 thread through and create lock"],"primary_counters":["Break the lapel grip before threading \u2014 extremely difficult to break once established","Stay tight and not allow lapel access","Specific worm guard passes (requires training)"],"notable_practitioners":["Keenan Cornelius"],"notes":"Keenan Cornelius invented and systematized the lapel guard family. The opponent's own lapel is threaded around their leg to create a powerful lock that requires specific knowledge to pass. Controversial in competition \u2014 some argue it slows the game. Keenan has dedicated entire instructionals to this","position_entered_from":["Lasso guard","De La Riva guard","Open guard gi"],"style_association":["Keenan Cornelius system","Modern gi sport BJJ"]},{"id":49,"name":"Rubber guard","aka":["Mission control","new york"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Elite","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Gogoplata","Triangle from rubber guard","Omoplata","Twister entry","Mission control"],"common_setups":["Closed guard \u2192 break posture \u2192 pull leg to shoulder \u2192 establish mission control","High guard \u2192 opponent postures slightly \u2192 pull leg high \u2192 lock in"],"primary_counters":["Stack and smash","Posture up before leg reaches shoulder","Grip strip on the controlling leg"],"notable_practitioners":["Eddie Bravo","Tony Ferguson","Nick Diaz"],"notes":"Eddie Bravo's system built around extreme flexibility and high guard control. Requires exceptional hip flexibility. Mission control (leg behind neck) \u2192 New York \u2192 Gogoplata is the primary finish sequence. Used effectively by Tony Ferguson in MMA. Less common in sport BJJ due to stalling concerns.","position_entered_from":["Closed guard","High guard"],"style_association":["10th Planet system","Eddie Bravo system"]},{"id":50,"name":"Single leg X guard","aka":["SLX","ashi garami"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["X-guard","Ashi garami","Heel hook entries","SLX sweep","Ankle lock from SLX"],"common_setups":["X-guard \u2192 remove top hook \u2192 single hook under thigh","RDLR \u2192 sit up \u2192 leg thread \u2192 SLX","Butterfly guard \u2192 one hook drops \u2192 insert under thigh"],"primary_counters":["Jump over the hook","Knee cut through","Backstep"],"notable_practitioners":["Gordon Ryan","Lachlan Giles","Eddie Cummings"],"notes":"One hook under the thigh from a seated position. Primary entry point into ashi garami / heel hook system. Also functions as a sweep guard \u2014 lifting and off-balancing opponent. The Danaher system uses SLX as the primary gateway into the leg lock matrix.","position_entered_from":["X-guard","Butterfly guard","RDLR"],"style_association":["Modern sport BJJ","Danaher leg lock system","No-gi competition"]},{"id":51,"name":"Deep half guard","aka":["Deep half","deep half guard"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Half guard","Electric chair sweep","Back take from deep half","Waiter sweep"],"common_setups":["Half guard \u2192 underhook \u2192 drive under opponent's hips \u2192 wrap far leg","Side control bottom \u2192 invert under \u2192 wrap far leg","Guard pass attempt \u2192 dive under as opponent passes"],"primary_counters":["Stay upright and never let opponent dive under hips","Whizzer the underhooking arm","Step over and sprawl to flatten opponent"],"notable_practitioners":["Jeff Glover","Brandon Mullins","Jake Mackenzie"],"notes":"Guard player dives under opponent's hips, wrapping both arms around the far leg. Creates extremely powerful sweep leverage. Electric chair is the signature submission from this position. Jake Mackenzie has perhaps the most complete deep half game in competition.","position_entered_from":["Half guard","Guard pass defense"],"style_association":["Modern sport BJJ","Jeff Glover system"]},{"id":52,"name":"Z-guard","aka":["Knee shield","Z-guard"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Half guard","Dogfight","Situp sweep","Z-guard sweep","Homer Simpson sweep"],"common_setups":["Half guard \u2192 insert knee shield across opponent's hip/chest as frame","Side control \u2192 shrimp and create knee shield","Elbow-knee escape \u2192 create knee shield before full guard is established"],"primary_counters":["Tilt pass \u2014 drive knee shield to mat","Headquarters pass \u2014 sit inside the knee shield","Long step pass"],"notable_practitioners":["Marcelo Garcia","Tom DeBlass","Craig Jones"],"notes":"The knee shield is a powerful frame that prevents opponent from flattening you out or passing. The Z-shape of the body (knee shield + body angle) creates the defensive structure. From here, coming up to the underhook is the primary goal to reach dogfight position.","position_entered_from":["Half guard","Side control escape"],"style_association":["No-gi BJJ","Wrestling-base BJJ"]},{"id":53,"name":"Lockdown","aka":["Lockdown half guard","Eddie Bravo lockdown"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Old school sweep","Electric chair","Whip-up","Dogfight","Half guard"],"common_setups":["Half guard \u2192 foot-over-foot lockdown on trapped leg \u2192 extend hips to stretch","Old school sweep failure \u2192 maintain lockdown"],"primary_counters":["Knee slice through lockdown","Stand up out of lockdown","Whizzer and flatten opponent"],"notable_practitioners":["Eddie Bravo","Geo Martinez","Richie Martinez"],"notes":"10th Planet signature control. Foot-over-foot lock on the trapped leg hyperextends and controls it, preventing opponent from using the leg to pass. Creates a platform for the full 10th Planet half guard system: old school sweep, electric chair, back take sequences.","position_entered_from":["Half guard"],"style_association":["10th Planet system","Eddie Bravo system"]},{"id":54,"name":"Collar-sleeve guard","aka":["Collar sleeve","93 guard"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Full body","risk_level":"Low","related_techniques":["Spider guard","Sit-up guard","Triangle from collar-sleeve","Berimbolo entry"],"common_setups":["One collar grip \u2192 one sleeve grip \u2192 feet on hip and bicep","Sit-up guard \u2192 establish collar and sleeve \u2192 insert feet"],"primary_counters":["Break collar grip first","Backstep pass","Knee cut"],"notable_practitioners":["Caio Terra","Lucas Lepri","Miyao brothers"],"notes":"One collar and one sleeve grip with feet as secondary controls. Highly versatile \u2014 transitions to spider, sit-up guard, berimbolo sequences. The sit-up and arm drag from this position is one of the most effective back-take entries in the gi.","position_entered_from":["Open guard gi","Sit-up guard"],"style_association":["Gi sport BJJ","IBJJF competition"]},{"id":55,"name":"93 guard","aka":["Sit-up guard","underhook guard"],"category":"Guard System","subcategory":"Guard bottom","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Dogfight","Sit-up sweep","Arm drag to back","Half guard","Butterfly guard"],"common_setups":["Half guard \u2192 get underhook \u2192 sit up \u2192 active guard game","Open guard \u2192 sit up with underhook or collar grip","Z-guard \u2192 come up to underhook \u2192 93 guard"],"primary_counters":["Whizzer to counter underhook","Underhook battle","Circle behind to take back"],"notable_practitioners":["Marcelo Garcia","Matheus Diniz"],"notes":"Sitting up with an underhook from the bottom, threatening back takes and takedowns. The underhook is the primary weapon \u2014 it creates the dogfight position when both players are seated. Very active, wrestling-influenced guard game.","position_entered_from":["Half guard","Open guard","Collar-sleeve guard"],"style_association":["No-gi BJJ","Wrestling-base BJJ"]},{"id":56,"name":"Mount","aka":["Mounted position","tate shiho gatame (partial)"],"category":"Position","subcategory":"Top control","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Rear naked choke","Armbar","Collar choke","Americana","Ezekiel","S-mount"],"common_setups":["Side control \u2192 knee slide to mount","Guard pass \u2192 drive knee through to mount","Back mount \u2192 opponent turns \u2192 transition to mount"],"primary_counters":["Upa / bridge and roll","Elbow-knee escape to guard","Half guard recovery"],"notable_practitioners":["Roger Gracie","Demian Maia","Rickson Gracie"],"notes":"Sitting on opponent's chest or belly, knees on the mat beside their hips. Highest control position in BJJ after back mount. High mount (close to head) is more controlling but harder to hold; low mount is more stable. S-mount is an advanced variation that threatens armbar and triangle simultaneously.","position_entered_from":["Side control","Guard pass","Back mount"],"style_association":["All styles","Traditional BJJ","MMA"]},{"id":57,"name":"Back mount","aka":["Rear mount","back control"],"category":"Position","subcategory":"Top control","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Rear naked choke","Bow and arrow choke","Body triangle","Seatbelt control"],"common_setups":["Take back via arm drag","Back take from dogfight","Berimbolo back take"],"primary_counters":["Seatbelt strip \u2014 shoulder walk escape","Hip escape to half guard","Roll opponent over"],"notable_practitioners":["Marcelo Garcia","Gordon Ryan","Andre Galvao"],"notes":"Chest to back, hooks in or body triangle. Most dominant position in BJJ \u2014 4 points in gi competition, back mount in no-gi. The seatbelt grip (top arm over chest, bottom arm under armpit) is the standard control. Body triangle replaces hooks for more secure control. Point of departure for RNC and bow","position_entered_from":["Back take","Turtle","Sweep"],"style_association":["All styles","No-gi BJJ","MMA"]},{"id":58,"name":"Side control","aka":["Kesa gatame (partial)","cross body"],"category":"Position","subcategory":"Top control","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Kimura","Americana","D'Arce choke","Arm triangle","Knee on belly","North-south"],"common_setups":["Any guard pass finish","Double leg takedown \u2192 sprawl to side control","Sweep opponent to side control"],"primary_counters":["Frame and shrimp to guard","Granby roll","Come to knees (turtle)"],"notable_practitioners":["Xande Ribeiro","Bernardo Faria","Robert Drysdale"],"notes":"Hip to hip with opponent, perpendicular to their body. Near side arm traps opponent's far arm or neck. Multiple grips possible: crossface + underhook, crossface + hip, kesa gatame. Standard starting point for submission attacks and mount transitions.","position_entered_from":["Guard pass","Takedown","Sweep"],"style_association":["All styles"]},{"id":59,"name":"North-south position","aka":["North-south","kami shiho gatame"],"category":"Position","subcategory":"Top control","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["North-south choke","Kimura from NS","D'Arce from NS","Side control"],"common_setups":["Side control \u2192 walk to head \u2192 north-south","Kimura from guard \u2014 roll to north-south","Turtle top \u2014 circle to north-south"],"primary_counters":["Bridge and roll","Granby roll","Frame and shrimp to half guard"],"notable_practitioners":["Marcelo Garcia","Robert Drysdale"],"notes":"Head above opponent's head, hips above opponent's chin. Primary attack from here is the north-south choke and kimura. Less stable than side control for beginners \u2014 hips must be heavy and chest pressure maintained. Difficult for opponent to escape due to lack of frames.","position_entered_from":["Side control","Kimura attempt"],"style_association":["Wrestling-base BJJ","No-gi BJJ"]},{"id":60,"name":"Knee on belly","aka":["Knee on stomach","knee ride"],"category":"Position","subcategory":"Top control","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Side control","Armbar from KOB","Baseball bat choke","Mount"],"common_setups":["Side control \u2192 post foot on mat \u2192 slide knee to belly","Guard pass \u2014 land in knee on belly","Transition from mount to KOB"],"primary_counters":["Push knee away and recover guard","Bridge into the knee","Roll away"],"notable_practitioners":["Leandro Lo","Romulo Barral","Bernardo Faria"],"notes":"One knee drives into the opponent's midsection while the other foot posts on the mat. 2 points in IBJJF competition. Creates tremendous discomfort and forces opponent to react \u2014 creating openings for armbars and chokes. A mobile position \u2014 used to transition between side control and mount.","position_entered_from":["Side control","Guard pass"],"style_association":["Sport BJJ","MMA","All styles"]},{"id":61,"name":"Crucifix","aka":["Crucifix position","reverse crucifix"],"category":"Position","subcategory":"Top control","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Turtle position","Arm triangle from crucifix","Neck crank from crucifix","Back mount"],"common_setups":["Turtle top \u2192 near arm trapped with legs \u2192 far arm controlled \u2192 crucifix","Back mount \u2192 step arm over and lock with leg \u2192 crucifix"],"primary_counters":["Fight the arm trap before both are controlled","Roll into opponent","Come to knees before second arm is trapped"],"notable_practitioners":["Neil Melanson","Garry Tonon"],"notes":"Both opponent's arms are controlled \u2014 one trapped by legs, one controlled by hands. Creates a highly vulnerable position for submissions including neck cranks, arm triangles, and chokes. Relatively rare in competition but devastating when achieved.","position_entered_from":["Turtle top","Back mount"],"style_association":["Wrestling-base BJJ","No-gi submission wrestling"]},{"id":62,"name":"Body triangle","aka":["Body triangle","leg triangle on body"],"category":"Position","subcategory":"Top control","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Medium","related_techniques":["Back mount","Rear naked choke","Bow and arrow choke"],"common_setups":["Back mount hooks \u2192 remove one hook \u2192 figure-four legs around midsection","Transition from double hooks when opponent defends one hook"],"primary_counters":["Create space with elbow into the knee","Hip escape before triangle is locked","Roll opponent to relieve pressure"],"notable_practitioners":["Gordon Ryan","Roger Gracie"],"notes":"Replaces back mount hooks with a triangle figure-four around the opponent's midsection. More secure than hooks \u2014 cannot be simply removed. The squeezing pressure is a submission threat itself (rib/organ pressure). Combined with RNC is extremely difficult to escape.","position_entered_from":["Back mount"],"style_association":["Back mount specialists","No-gi BJJ","MMA"]},{"id":63,"name":"Turtle position (defensive)","aka":["Turtle","all-fours"],"category":"Position","subcategory":"Defensive","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Sit-out escape","Granby roll","Back take from turtle","Anaconda choke","Clock choke"],"common_setups":["Guard passed \u2192 roll to knees","Takedown attempted \u2192 drop to turtle","Side control \u2192 come to knees to prevent mount"],"primary_counters":["Opponent attacks back directly","Clock choke / bow and arrow","Anaconda / D'Arce choke"],"notable_practitioners":["Keenan Cornelius","Jake Shields"],"notes":"Defensive position on all fours. Protects against most submissions but is vulnerable to back takes and front headlock attacks. The goal from turtle is to either sit out/switch (wrestling escape) or granby roll to create space. Staying in turtle too long invites back control.","position_entered_from":["Guard pass defense","Takedown defense","Side control escape"],"style_association":["All styles","Wrestling-base BJJ"]},{"id":64,"name":"50/50 position","aka":["50/50","fifty-fifty"],"category":"Leg Entanglement","subcategory":"Leg control","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Medium","related_techniques":["Inside heel hook","Outside heel hook","Ashi garami","Saddle position"],"common_setups":["Heel hook attempt \u2192 opponent defends \u2192 mutual leg entanglement","DLR \u2192 leg cross \u2192 50/50","SLX \u2192 opponent counters \u2192 mutual position"],"primary_counters":["Escape before 50/50 is locked \u2014 it is very difficult to improve position once equal","Inside heel hook is the primary attack","Toehold as secondary"],"notable_practitioners":["Gordon Ryan","Eddie Cummings","Garry Tonon"],"notes":"Symmetrical leg entanglement \u2014 both players have equal leg control. Often leads to heel hook exchanges. Points-based scoring often disadvantages 50/50 play as neither player scores. The dominant player is whoever better understands the heel hook mechanics from equal positions.","position_entered_from":["Leg entanglement exchanges","DLR","Heel hook defense"],"style_association":["Leg lock systems","Modern no-gi BJJ","ADCC competition"]},{"id":65,"name":"Saddle position","aka":["411","honey hole"],"category":"Leg Entanglement","subcategory":"Leg control","skill_level":"Elite","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only","body_target":"Full body","risk_level":"High","related_techniques":["Inside heel hook","Kneebar","Toehold","50/50","Ashi garami"],"common_setups":["SLX \u2192 step over for inside heel \u2192 complete saddle","Heel hook attempt \u2192 step over top leg \u2192 411 lock","RDLR transition \u2192 insert both legs"],"primary_counters":["Outside heel hook counter attack before locked","Prevent second leg from crossing over","Hand fight to prevent heel cup"],"notable_practitioners":["Gordon Ryan","Eddie Cummings","John Danaher"],"notes":"The 411 (four-one-one) / honey hole is the dominant leg entanglement position. Both legs are inside the opponent's \u2014 the outside leg hooks over, the inside leg hooks under. Creates the highest-percentage inside heel hook and is asymmetric, giving attacker advantage. Gordon Ryan has made this the cen","position_entered_from":["Leg entanglement","RDLR","Single leg X"],"style_association":["Danaher Death Squad","Leg lock specialists","ADCC elite"]},{"id":66,"name":"Ashi garami","aka":["Single leg X","leg knot"],"category":"Leg Entanglement","subcategory":"Leg control","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Medium","related_techniques":["Heel hook","Ankle lock","Single leg X","Outside ashi","Saddle"],"common_setups":["RDLR \u2192 sit up \u2192 thread second leg \u2192 ashi garami","SLX \u2192 more upright position with full leg lock entry","Guard pass attempt caught \u2192 sit back to ashi"],"primary_counters":["Step over the hook","Knee shield to prevent entry","Jump over"],"notable_practitioners":["Masakazu Imanari","Gordon Ryan","John Danaher"],"notes":"The fundamental leg entanglement \u2014 one hook under the thigh from the outside. Primary attacking position for ankle locks. The entry point for the entire Danaher leg lock system. Imanari roll is a spinning entry to ashi garami from standing.","position_entered_from":["RDLR","SLX guard","Guard passing"],"style_association":["Danaher leg lock system","No-gi BJJ","Judo origin"]},{"id":67,"name":"Hip bump sweep","aka":["Sit-up sweep","hip bump"],"category":"Sweep","subcategory":"Guard sweep","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Scissor sweep","Kimura from guard","Triangle from failed sweep","Closed guard"],"common_setups":["Closed guard \u2192 opponent postures up \u2192 sit up explosively \u2192 post hand \u2192 rotate hips through","Set up with kimura attempt \u2014 opponent posts hand to defend \u2192 hip bump that hand","Collar grip \u2192 pull \u2192 opponent resists \u2192 sit up into hip bump"],"primary_counters":["Post the arm to the mat","Base wide with knees","Post the head to the mat"],"notable_practitioners":["Rickson Gracie","Demian Maia"],"notes":"The sit-up sweep. Drive hips through explosively \u2014 the power comes from sitting to your hip and driving through, not from pulling with your arms. Works best when opponent is posturing up. Naturally chains with the kimura \u2014 if they post to stop the sweep, attack the posted arm.","position_entered_from":["Closed guard"],"style_association":["All styles","Traditional BJJ"]},{"id":68,"name":"Scissor sweep","aka":["Kani basami (variation)","scissor sweep"],"category":"Sweep","subcategory":"Guard sweep","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Hip bump sweep","Flower sweep","Collar-sleeve guard","Closed guard"],"common_setups":["Open guard \u2192 one foot on hip \u2192 other foot on thigh \u2192 scissor legs","Closed guard \u2192 open \u2192 establish scissor position \u2192 chop","Collar-sleeve \u2192 pull sleeve down \u2192 scissor legs"],"primary_counters":["Base wide","Post the free leg","Backstep away from sweep"],"notable_practitioners":["Royce Gracie","Jean Jacques Machado"],"notes":"One leg pushes at the hip, other leg chops behind the knee, creating a scissoring action that destroys balance. The collar-sleeve version is more common in modern gi \u2014 sleeve controls the arm while the scissor action is applied. Must control the sleeve to prevent the post.","position_entered_from":["Closed guard"],"style_association":["Traditional BJJ","All styles"]},{"id":69,"name":"Flower sweep","aka":["Pendulum sweep","flower sweep"],"category":"Sweep","subcategory":"Guard sweep","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Hip bump sweep","Scissor sweep","Closed guard","Omoplata"],"common_setups":["Closed guard \u2192 opponent leans forward \u2192 hook leg behind knee \u2192 pendulum swing \u2192 reverse","Failed hip bump sweep \u2192 arm isolated \u2192 grab arm \u2192 pendulum opposite leg"],"primary_counters":["Base with both knees \u2014 don't lean forward","Remove arm from isolation","Post the free leg"],"notable_practitioners":["Royce Gracie","Renzo Gracie"],"notes":"Uses a pendulum kicking motion of one leg to create rotational momentum while gripping the arm. The leg swings from behind the knee in an arc \u2014 the power comes from the pendulum motion, not from leg strength. Transitions naturally to omoplata if opponent rolls forward.","position_entered_from":["Closed guard"],"style_association":["Traditional BJJ","All styles"]},{"id":70,"name":"Butterfly sweep","aka":["Hook sweep","butterfly sweep"],"category":"Sweep","subcategory":"Guard sweep","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Butterfly guard","Arm drag","X-guard","Elevator sweep"],"common_setups":["Butterfly guard \u2192 establish underhook \u2192 lift hook while controlling far side \u2192 roll over hook","Butterfly guard \u2192 arm drag \u2192 sweep over dragged arm side","Sit-up guard \u2192 establish underhook \u2192 butterfly hook elevates"],"primary_counters":["Post the hand","Crossface to flatten","Go to the side being swept"],"notable_practitioners":["Marcelo Garcia","Lucas Lepri"],"notes":"The primary butterfly guard sweep. Underhook controls the far side, hook lifts the near side. The key mechanic is connecting the underhook to the hook lift \u2014 when the underhook rises, the hook follows. Marcelo Garcia's butterfly sweep is the definitive version.","position_entered_from":["Butterfly guard"],"style_association":["No-gi BJJ","Marcelo Garcia system"]},{"id":71,"name":"Berimbolo","aka":["Inversion sweep","berimbolo back take"],"category":"Sweep","subcategory":"Guard sweep / back take","skill_level":"Elite","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["De La Riva guard","Kiss of the dragon","Back take","Collar-sleeve guard"],"common_setups":["DLR \u2192 grip sleeve and ankle \u2192 invert under hips \u2192 hook over near hip \u2192 back take","Collar-sleeve \u2192 pull to off-balance \u2192 invert \u2192 berimbolo rotation"],"primary_counters":["Step over before the rotation completes","Sit to the floor and flatten","Specific anti-berimbolo pressure from passing"],"notable_practitioners":["Rafael Mendes","Guilherme Mendes","Paulo Miyao"],"notes":"The Mendes Brothers systematized the berimbolo in the early 2010s, transforming modern gi competition. An inversion from DLR that threads under the opponent to emerge behind them. Requires significant inversion ability and timing. Kiss of the dragon is the counter-berimbolo.","position_entered_from":["De La Riva guard","Collar-sleeve guard"],"style_association":["Modern sport BJJ","Mendes Brothers system","IBJJF competition"]},{"id":72,"name":"X-guard sweep","aka":["X-sweep","X-guard tilt"],"category":"Sweep","subcategory":"Guard sweep","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["X-guard","Single leg X","Butterfly sweep","Ashi garami entries"],"common_setups":["X-guard \u2192 angle foot on hip outward \u2192 other foot pushes \u2192 tilt opponent back","SLX \u2192 extend both hooks \u2192 opponent falls back \u2192 come up"],"primary_counters":["Jump over the hook","Knee cut","Hop to the extended side"],"notable_practitioners":["Marcelo Garcia","Bernardo Faria"],"notes":"The extension of both X-guard hooks simultaneously creates a powerful mechanical tilt. The outer foot pushes the hip, the inner foot lifts the thigh \u2014 coordinated extension tilts opponent backward.","position_entered_from":["X-guard","Single leg X"],"style_association":["Sport BJJ","Marcelo Garcia system"]},{"id":73,"name":"De La Riva sweep","aka":["DLR sweep","tripod sweep variation"],"category":"Sweep","subcategory":"Guard sweep","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["De La Riva guard","Berimbolo","Back take from DLR","Tripod sweep"],"common_setups":["DLR \u2192 grip ankle and collar \u2192 push hip foot \u2192 tilt forward","DLR \u2192 sickle sweep variation: ankle grip \u2192 push knee back while pulling ankle"],"primary_counters":["Post the free hand","Backstep to remove hook","Drive knee through"],"notable_practitioners":["Ricardo De La Riva","Cobrinha"],"notes":"Multiple sweep options from DLR \u2014 push ankle away while pulling collar, or sickle the ankle. The DLR hook provides the mechanical advantage for tilting the opponent.","position_entered_from":["De La Riva guard"],"style_association":["Modern sport BJJ gi"]},{"id":74,"name":"Electric chair sweep","aka":["Electric chair","calf slicer sweep"],"category":"Sweep","subcategory":"Guard sweep / submission threat","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"ADCC / Submission only (compression lock aspect)","body_target":"Knee","risk_level":"High","related_techniques":["Deep half guard","Lockdown","Calf slicer","Waiter sweep"],"common_setups":["Deep half \u2192 reach through legs \u2192 far leg ankle grip \u2192 extend hips for compression + sweep","Lockdown \u2192 vaporizer position \u2192 electric chair extension"],"primary_counters":["Never let both arms come through the far leg","Crossface pressure to prevent electric chair entry","Whizzer to prevent deep half entry"],"notable_practitioners":["Eddie Bravo","Jeff Glover","Jake Mackenzie"],"notes":"The electric chair is both a sweep and a leg lock threat \u2014 the spine extends against the knee while creating the sweep. The leg compression component makes it illegal under IBJJF rules as a calf slicer. Highly effective in submission-only formats.","position_entered_from":["Deep half guard","Lockdown (10th Planet)"],"style_association":["10th Planet system","Deep half guard specialists"]},{"id":75,"name":"Waiter sweep","aka":["Waiter sweep","leg underhook sweep"],"category":"Sweep","subcategory":"Guard sweep","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Deep half guard","Electric chair","Half guard sweeps"],"common_setups":["Half guard \u2192 underhook far leg \u2192 extend leg up like a waiter's tray \u2192 opponent falls forward","Deep half \u2192 reach for far ankle \u2192 lift and sweep"],"primary_counters":["Sprawl to prevent underhook","Post free hand","Step over the lifting leg"],"notable_practitioners":["Jeff Glover","Jake Mackenzie"],"notes":"The far leg is controlled and lifted like a waiter carrying a tray \u2014 hence the name. This off-balances the opponent forward over the guard player. Common finish is to come up behind for back control.","position_entered_from":["Half guard","Deep half guard"],"style_association":["Half guard specialists","No-gi BJJ"]},{"id":76,"name":"Homer Simpson sweep","aka":["Old school sweep","knee shield sweep"],"category":"Sweep","subcategory":"Guard sweep","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Z-guard","Half guard","Dogfight","Knee shield"],"common_setups":["Z-guard \u2192 underhook on near arm \u2192 knee shield push \u2192 roll over knee shield side","Knee shield \u2192 drive opponent back \u2192 switch base and come on top"],"primary_counters":["Tilt the knee shield down before opponent can push","Underhook battle \u2014 don't let them control the arm","Post far arm"],"notable_practitioners":["Tom DeBlass","Craig Jones"],"notes":"Named because of the tumbling motion that resembles Homer Simpson falling. The knee shield creates a frame that when opponent pushes into, allows the guard player to roll through to top position.","position_entered_from":["Z-guard / knee shield half guard"],"style_association":["Half guard systems","Wrestling-base BJJ"]},{"id":77,"name":"Sit-up sweep","aka":["Technical stand-up sweep","sit-up guard sweep"],"category":"Sweep","subcategory":"Guard sweep","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Butterfly guard","93 guard","Arm drag","Dogfight"],"common_setups":["Butterfly guard \u2192 underhook \u2192 single leg \u2192 shoot \u2192 complete takedown","Sit-up guard \u2192 underhook battle won \u2192 technical stand-up and shoot"],"primary_counters":["Whizzer to counter the underhook","Sprawl on the shot","Underhook battle \u2014 stay on top of the underhook"],"notable_practitioners":["Marcelo Garcia","Jake Shields"],"notes":"Come to sitting position with underhook, then shoot to single or double leg. Bridges guard game and takedown game \u2014 the sit-up creates enough distance and angle to execute a takedown from the bottom.","position_entered_from":["Butterfly guard","Half guard","Sit-up guard"],"style_association":["Wrestling-base BJJ","No-gi BJJ"]},{"id":78,"name":"Torreando sweep / reversal","aka":["Bullfighter guard pass reversal"],"category":"Sweep","subcategory":"Guard recovery / reversal","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Torreando pass","Guard recovery","Open guard"],"common_setups":["Opponent grabs legs for torreando \u2192 grab their wrists \u2192 pull and come to knees","Pants grips applied \u2192 shrimp hard away \u2192 grab wrists \u2192 reverse"],"primary_counters":["Maintain momentum \u2014 don't pause during the torreando","Release leg grip quickly"],"notable_practitioners":["Caio Terra","Lucas Lepri"],"notes":"Counter to the torreando pass \u2014 when opponent has leg grips, pulling their wrists and coming to knees reverses position. Timing is key \u2014 must move before they circle to the side.","position_entered_from":["Open guard \u2014 opponent performing torreando pass"],"style_association":["Sport BJJ","Guard recovery systems"]},{"id":79,"name":"Tripod sweep","aka":["Tripod","tripod sweep"],"category":"Sweep","subcategory":"Guard sweep","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["De La Riva guard","Sickle sweep","Hook sweep","Open guard"],"common_setups":["One foot on hip \u2192 other foot on knee \u2192 grip ankle \u2192 push hip foot while pulling ankle"],"primary_counters":["Pull the ankle grip free","Hop over the leg","Step backward"],"notable_practitioners":["Cobrinha","Rafael Mendes"],"notes":"Classic open guard sweep. One foot on hip controls distance, other foot on knee assists with the sweep, ankle grip completes the triangle of control. Very effective against standing opponents.","position_entered_from":["Open guard","De La Riva guard"],"style_association":["Modern sport BJJ","All styles"]},{"id":80,"name":"Torreando pass","aka":["Bullfighter pass","torreando"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Knee slice pass","Open guard","Leg drag","Side control"],"common_setups":["Grab both ankles/pants \u2192 push legs to one side \u2192 step around to side control","Grip both knees \u2192 pivot legs away \u2192 walk to side control","Grip one pant leg \u2192 push knee across \u2192 circle to pass"],"primary_counters":["Hip escape away from pass direction","Grab the passer's wrists and reverse","Re-guard with hook"],"notable_practitioners":["Leandro Lo","Bernardo Faria","Rubens Charles"],"notes":"Named after the bullfighter (toreador). Push legs to one side and circle the opposite direction. The key is keeping the opponent's legs away from you as you circle. One of the most fundamental passing techniques \u2014 high percentage and relatively low risk.","position_entered_from":["Standing vs open guard","Kneeling vs open guard"],"style_association":["All styles","Sport BJJ","MMA"]},{"id":81,"name":"Knee slice pass","aka":["Knee cut pass","knee slice"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Torreando pass","Half guard top","Side control","Over-under pass"],"common_setups":["Underhook near side \u2192 knee slices through guard from hip to hip \u2192 finish to side control","Crossface \u2192 knee slides through the gap between opponent's legs","From headquarters: knee slices through while maintaining crossface"],"primary_counters":["Knee shield to block the slice","Re-guard by pulling knee in","Underhook to sit-up guard"],"notable_practitioners":["Bernardo Faria","Xande Ribeiro","Tom DeBlass"],"notes":"The knee drives from the hip across the thigh to the mat. Crossface and underhook control the upper body while the knee works. One of the most universal passes \u2014 works from standing, kneeling, and in half guard. The knee must stay in contact and pressure throughout.","position_entered_from":["Half guard top","Open guard","Headquarters position"],"style_association":["All styles","Pressure passing"]},{"id":82,"name":"Over-under pass","aka":["Over-under","OU pass"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Knee slice pass","Double under pass","Side control","Headquarters position"],"common_setups":["One arm over one thigh \u2192 other arm under the other thigh \u2192 drive hips through \u2192 circle to side control","Headquarters position \u2192 establish over-under grips \u2192 pressure forward"],"primary_counters":["Hip escape to create distance","Triangle as opponent pressures","Go to back when OU is established"],"notable_practitioners":["Bernardo Faria","Rodolfo Vieira","Erberth Santos"],"notes":"One arm goes over the near thigh, one arm threads under the far thigh. Creates a powerful pinching action that controls both legs simultaneously. The over-under grip allows driving through the guard with body weight. Bernardo Faria built his entire game around this pass.","position_entered_from":["Seated guard","Open guard","Half guard top"],"style_association":["Pressure passing","Bernardo Faria system"]},{"id":83,"name":"Double under pass","aka":["Stack pass","double under"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Over-under pass","Triangle choke defense","Stack pass","Side control"],"common_setups":["Both arms thread under both thighs \u2192 stack opponent on shoulders \u2192 walk hips around \u2192 side control","Triangle defense: stack the triangle and walk around"],"primary_counters":["Hip escape before being stacked","Granby roll while stacked","Grab the neck to prevent stacking"],"notable_practitioners":["Rodolfo Vieira","Bernardo Faria","Xande Ribeiro"],"notes":"Both arms scoop under both thighs and stack opponent's hips above their shoulders. Very effective against triangle attacks. The stacking removes opponent's ability to hip escape. Finish by walking around the head to side control.","position_entered_from":["Open guard","Guard pass attempt"],"style_association":["Sport BJJ","Pressure passing"]},{"id":84,"name":"Leg drag pass","aka":["Leg drag","leg pull pass"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Torreando pass","DLR guard","Side control","Back take from leg drag"],"common_setups":["Grab near leg \u2192 drag across to mat on opposite side \u2192 chest down to pin \u2192 walk to side control","DLR \u2192 remove hook \u2192 drag leg across \u2192 pin \u2192 pass"],"primary_counters":["Hip escape away before leg is dragged","Frame and create space","Pull guard back"],"notable_practitioners":["Leandro Lo","Rafael Mendes","Lucas Lepri"],"notes":"Drag one of opponent's legs to the mat across the body's centerline, then establish a chest-to-thigh connection. This pins the leg and collapses the guard structure. Very effective in no-gi because there are no pants grips for the guard player to recover with.","position_entered_from":["Open guard","De La Riva guard","Spider guard"],"style_association":["Modern sport BJJ","No-gi BJJ"]},{"id":85,"name":"Smash pass","aka":["Body weight pass","pressure pass"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Half guard top","Tilt pass","Over-under pass","Side control"],"common_setups":["Half guard top \u2192 flatten opponent \u2192 crossface \u2192 smash knee shield down \u2192 tilt pass","General: drive weight into opponent and flatten \u2192 lateral pass","Underhook battle won \u2192 chest pressure \u2192 walk around"],"primary_counters":["Never allow flattening \u2014 stay on side and maintain frames","Hip escape when pressure is applied","Come to knees"],"notable_practitioners":["Xande Ribeiro","Tom DeBlass","Bernardo Faria"],"notes":"The general category of passing that uses body weight and pressure rather than speed. The philosophy is to first flatten the opponent, then pass. Crossface drives the head away, underhook prevents hip escape, weight kills frames. Less athletic than speed-based passing but very reliable.","position_entered_from":["Half guard top","Open guard","Turtle top"],"style_association":["Pressure passing system","Wrestling-base BJJ"]},{"id":86,"name":"Tilt pass","aka":["Half guard tilt","tilt"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Half guard top","Knee slice pass","Smash pass","Side control"],"common_setups":["Half guard top \u2192 underhook near side \u2192 step foot over hip \u2192 tilt opponent to back \u2192 slide knee free"],"primary_counters":["Don't allow underhook to be established","Frame on hip to prevent tilt","Bridge into the tilt direction"],"notable_practitioners":["Tom DeBlass","Neil Melanson"],"notes":"From half guard top with underhook \u2014 step far foot over opponent's hip and tilt them to their back. Slides the trapped leg out as they fall back. Clean finish when executed properly.","position_entered_from":["Half guard top"],"style_association":["Half guard top systems","Pressure passing"]},{"id":87,"name":"Cartwheel pass","aka":["Rolling pass","cartwheel"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Elite","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["DLR guard","Open guard passing","Torreando pass"],"common_setups":["DLR hook \u2192 opponent's hook on hip \u2192 cartwheel over the hook \u2192 land on other side"],"primary_counters":["Maintain the hook through the cartwheel attempt","Re-guard during cartwheel","Pull guard"],"notable_practitioners":["Rafael Mendes","Paulo Miyao"],"notes":"An acrobatic pass that cartwheels over the guard player's legs. High risk/reward \u2014 if executed perfectly, bypasses all guards; if failed, gives up position. Predominantly a sport BJJ technique due to the athletic demands.","position_entered_from":["Open guard","DLR guard"],"style_association":["Modern sport BJJ","Acrobatic game"]},{"id":88,"name":"Headquarters pass","aka":["HQ position","headquarters"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Knee slice pass","Over-under pass","Half guard top","Leg drag"],"common_setups":["Sit inside opponent's guard \u2014 one knee up, one knee down \u2192 inside position \u2192 pass options","Guard approach \u2192 sit to HQ \u2192 knee slice or over-under from HQ"],"primary_counters":["Sit up and attack the near leg","Take the back from inside HQ","Establish underhook from guard bottom"],"notable_practitioners":["Gordon Ryan","John Danaher","Nicky Rodriguez"],"notes":"A systematic management position before committing to a pass direction. Sitting with one knee up, one knee down inside opponent's guard gives options for knee slice (leading knee), over-under (both options), or leg drag. The Danaher system heavily features HQ as a centralized position.","position_entered_from":["Open guard","Half guard approach"],"style_association":["Modern sport BJJ","Danaher passing system"]},{"id":89,"name":"X-pass","aka":["X-pass","headquarters X-pass"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Headquarters position","Knee slice pass","Over-under pass"],"common_setups":["HQ \u2192 underhook near leg \u2192 step far leg back \u2192 drive X motion through \u2192 side control"],"primary_counters":["Hip escape away from pass","Establish frames before X motion","Pull guard"],"notable_practitioners":["Gordon Ryan","Nicky Rodriguez"],"notes":"Transition from headquarters that creates an X-shaped body path as the passer drives through.","position_entered_from":["Headquarters position","Open guard"],"style_association":["Modern no-gi BJJ","Danaher passing"]},{"id":90,"name":"Long step pass","aka":["Long step","combat base pass"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["DLR guard","RDLR guard","Torreando pass","Side control"],"common_setups":["DLR or RDLR hook present \u2192 step the hooked leg far back \u2192 drive knee through \u2192 pass to side control","Open guard \u2192 long step one leg back \u2192 collapse guard \u2192 side control"],"primary_counters":["Maintain hook through the long step","Hip escape","Re-establish guard"],"notable_practitioners":["Leandro Lo","Marcus Buchecha"],"notes":"Stepping the lead leg far back to strip a DLR or RDLR hook, then driving the knee through. Simple and effective \u2014 doesn't require upper body grips.","position_entered_from":["Open guard","DLR guard","RDLR guard"],"style_association":["Modern sport BJJ","No-gi BJJ"]},{"id":91,"name":"Spider guard pass","aka":["Lasso break pass","sleeve strip pass"],"category":"Guard Pass","subcategory":"Passing technique","skill_level":"Intermediate","gi_nogi":"Gi only","ruleset_legality":"Gi IBJJF / ADCC / Submission only","body_target":"Full body","risk_level":"Low","related_techniques":["Spider guard","Lasso guard","Torreando pass","Side control"],"common_setups":["Spider guard \u2192 strip bicep foot \u2192 knee cut \u2192 pass","Lasso guard \u2192 step over lasso \u2192 backstep \u2192 torreando","Two-on-one sleeve strip \u2192 drive through"],"primary_counters":["Re-establish sleeve grips","Triangle as bicep foot is removed","Omoplata as bicep foot is stripped"],"notable_practitioners":["Marcus Buchecha","Leandro Lo","Bernardo Faria"],"notes":"The key to passing spider is stripping the bicep-foot connection before the guard player can react. Grip fighting to break sleeve grips is equally important. The strip and pass must be done in one continuous motion.","position_entered_from":["Spider guard","Lasso guard"],"style_association":["Gi sport BJJ","IBJJF competition"]},{"id":92,"name":"Double leg takedown","aka":["Double leg","double"],"category":"Takedown & Throw","subcategory":"Shooting takedown","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Single leg takedown","High crotch","Guard pull","Sprawl"],"common_setups":["Level change \u2192 penetration step \u2192 drive both arms through legs \u2192 drive forward","High crotch \u2192 switch to double \u2192 finish","Snap down \u2192 opponent postures \u2192 shoot double"],"primary_counters":["Sprawl \u2014 drive hips to mat and redirect opponent's head","Guillotine choke on the shot","Whizzer + circle away"],"notable_practitioners":["Cael Sanderson","Henry Cejudo","Khabib Nurmagomedov"],"notes":"The most fundamental wrestling takedown. Level change drives below opponent's hips, penetration step between their legs, arms drive through both legs. Finish by driving through or lifting. Sprawl is the primary BJJ counter \u2014 hips drop, head redirected, stand-up to front headlock.","position_entered_from":["Standing","Clinch"],"style_association":["Wrestling-base BJJ","All styles","MMA"]},{"id":93,"name":"Single leg takedown","aka":["Single leg","uchi mata gaeshi (partial)"],"category":"Takedown & Throw","subcategory":"Shooting takedown","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Double leg","High crotch","X-guard entry from single leg defense","Guillotine counter"],"common_setups":["Penetration step \u2192 attack one leg \u2192 drive through or trip","Double leg attempt \u2192 opponent defends \u2192 switch to single","Opponent's lead leg presented \u2192 reach \u2192 single leg"],"primary_counters":["Whizzer + hop around","Guillotine on the single","Post forearm on head \u2192 sprawl"],"notable_practitioners":["Dan Gable","Ben Askren","Jake Herbert"],"notes":"Attacking one leg with multiple finish options: drive through, trip the standing leg, lift and dump. The head position during a single leg critically determines success \u2014 head outside leads to easier finishes; head inside is more dangerous.","position_entered_from":["Standing","Clinch","Guard pull defense"],"style_association":["Wrestling-base BJJ","All styles","MMA"]},{"id":94,"name":"High crotch","aka":["High crotch single","inside trip"],"category":"Takedown & Throw","subcategory":"Shooting takedown","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Double leg","Single leg","Front headlock","Snap down"],"common_setups":["Penetration step inside \u2192 arm drives high up the crotch \u2192 transition to double or trip","Tie-up \u2192 snap down \u2192 shoot high crotch"],"primary_counters":["Front headlock when head is low","Whizzer","Cross-face and redirect"],"notable_practitioners":["Jordan Burroughs","Kyle Snyder"],"notes":"The arm drives inside the leg and up into the crotch area \u2014 higher than a standard single leg. Creates inside position and can transition to double leg or leg trip. Excellent in no-gi where underhooks are critical.","position_entered_from":["Standing","Clinch"],"style_association":["Wrestling-base BJJ","Freestyle wrestling"]},{"id":95,"name":"Arm drag to back","aka":["Arm drag","arm drag takedown"],"category":"Takedown & Throw","subcategory":"Clinch technique","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Back mount","Butterfly guard","Double leg","Rear naked choke"],"common_setups":["Grip opponent's sleeve/wrist \u2192 pull while stepping to the side \u2192 get behind for back take","Butterfly guard \u2192 arm drag \u2192 come up behind","Clinch \u2192 arm drag \u2192 circle behind"],"primary_counters":["Step with the drag \u2014 don't let them get behind","Counter arm drag","Whizzer to block the circle"],"notable_practitioners":["Marcelo Garcia","Matt Serra","Jon Jones"],"notes":"Marcelo Garcia's signature technique. Two-on-one or sleeve grip pulls the arm across, creating a lane to step behind. Can be executed from standing, seated guard, or butterfly guard. Creates back take or at minimum a dominant angle for a shot.","position_entered_from":["Standing","Butterfly guard","Seated guard"],"style_association":["No-gi BJJ","Wrestling-base BJJ","Marcelo Garcia system"]},{"id":96,"name":"Snap down","aka":["Head snap","front headlock entry"],"category":"Takedown & Throw","subcategory":"Clinch technique","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Front headlock","Guillotine","D'Arce choke","Anaconda choke"],"common_setups":["Collar tie \u2192 snap head down \u2192 opponent's posture breaks \u2192 attack from front headlock","Bicep tie \u2192 snap \u2192 front headlock","Block shot \u2192 snap head down \u2192 front headlock"],"primary_counters":["Posture up before snap connects","Sit out","Come up to full guard pull"],"notable_practitioners":["Marcelo Garcia","Frank Mir"],"notes":"Snapping the head down breaks posture and creates the front headlock position. From front headlock, multiple attacks open: guillotine, D'Arce, anaconda. Essential in no-gi for disrupting an opponent's posture and setting up submissions or takedowns.","position_entered_from":["Standing","Collar tie"],"style_association":["Wrestling-base BJJ","No-gi BJJ","MMA"]},{"id":97,"name":"Osoto gari","aka":["Large outer reap","outside leg reap"],"category":"Takedown & Throw","subcategory":"Judo throw","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Medium","related_techniques":["Kouchi gari","Ouchi gari","Harai goshi"],"common_setups":["Grip lapel and sleeve \u2192 step close \u2192 reap outside leg back \u2192 lean opponent backward","Off-balance backward \u2192 drive shoulder in \u2192 reap leg"],"primary_counters":["Step back with the reaping leg","Counter osoto","Sprawl angle"],"notable_practitioners":["Masahiko Kimura","Neil Adams"],"notes":"Classic judo reap. The reaping leg sweeps the opponent's outside supporting leg backward while the upper body pushes them backward. One of the most powerful throws in judo \u2014 can produce a direct ippon. From BJJ perspective, follow up directly into side control.","position_entered_from":["Standing","Clinch"],"style_association":["Judo base BJJ","Gi BJJ"]},{"id":98,"name":"Seoi nage","aka":["Shoulder throw","ippon seoi nage"],"category":"Takedown & Throw","subcategory":"Judo throw","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Medium","related_techniques":["O-goshi","Tai otoshi","Uchi mata"],"common_setups":["Sleeve and lapel grip \u2192 turn in \u2192 hips under opponent \u2192 load them on back \u2192 forward throw","Gripping arm under opponent's arm \u2192 throw over shoulder"],"primary_counters":["Sprawl over the throw","Counter to back take","Hand post"],"notable_practitioners":["Tadahiro Nomura","Kosei Inoue"],"notes":"Throw loads opponent onto the back and throws them forward. Two variations: standard (arm under armpit) and ippon seoi nage (arm threads through). Very high percentage at the elite judo level. In BJJ, creates direct access to mount after the throw.","position_entered_from":["Standing","Gi clinch"],"style_association":["Judo base BJJ","Gi BJJ"]},{"id":99,"name":"Uchi mata","aka":["Inner thigh throw","uchi mata"],"category":"Takedown & Throw","subcategory":"Judo throw","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Medium","related_techniques":["Harai goshi","Seoi nage","Kouchi gari"],"common_setups":["Sleeve and lapel grip \u2192 entry \u2192 inner thigh kick up between opponent's legs \u2192 throw forward","Setup with several other throws \u2192 opponent adjusts \u2192 uchi mata"],"primary_counters":["Step back and out","Counter to uchi mata","Hikkomi gaeshi"],"notable_practitioners":["Yasuhiro Yamashita","Ilias Iliadis"],"notes":"One of the most powerful and versatile judo throws. The attacking leg sweeps up between opponent's legs and through their thighs. Works in many directions and from many gripping positions. Requires substantial technique to execute \u2014 not beginner-appropriate.","position_entered_from":["Standing","Clinch"],"style_association":["Judo base BJJ","Gi BJJ"]},{"id":100,"name":"O-goshi","aka":["Major hip throw","hip throw"],"category":"Takedown & Throw","subcategory":"Judo throw","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Medium","related_techniques":["Seoi nage","Harai goshi","Uchi mata"],"common_setups":["Arm around waist or grip \u2192 turn hips under \u2192 load weight \u2192 hip throw forward"],"primary_counters":["Sprawl over","Block with hip","Counter to back"],"notable_practitioners":["Jigoro Kano"],"notes":"The foundational hip throw in judo \u2014 one of the first throws learned. Hips go below opponent's center of gravity, load their weight, throw forward over the hip. Direct to mount after successful throw in BJJ.","position_entered_from":["Standing","Clinch"],"style_association":["Judo base BJJ","Traditional BJJ"]},{"id":101,"name":"Kouchi gari","aka":["Small inner reap","ankle reap"],"category":"Takedown & Throw","subcategory":"Judo throw","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Osoto gari","Ouchi gari","Ankle pick"],"common_setups":["Grip \u2192 reap inside ankle of opponent's lead foot \u2192 pull them forward over the reap","Setup combination with osoto \u2192 kouchi"],"primary_counters":["Step the reaping leg forward","Hop over the reap"],"notable_practitioners":["Neil Adams","Toshihiko Koga"],"notes":"Small reap to the inside ankle. Works best as a combination technique or when opponent steps forward. Simpler mechanics than major throws \u2014 good for BJJ practitioners who want a basic judo throw entry.","position_entered_from":["Standing","Clinch"],"style_association":["Judo base BJJ","Traditional BJJ"]},{"id":102,"name":"Imanari roll","aka":["Flying ashi garami","Imanari roll entry"],"category":"Takedown & Throw","subcategory":"Leg lock entry","skill_level":"Elite","gi_nogi":"Both","ruleset_legality":"All (technique legal; resulting leg lock may be restricted)","body_target":"Full body","risk_level":"Medium","related_techniques":["Ashi garami","Heel hook","Ankle lock"],"common_setups":["Standing \u2192 spinning/cartwheel entry to ashi garami or heel hook position from standing"],"primary_counters":["Jump over the roll","Step back before rotation completes","Sprawl"],"notable_practitioners":["Masakazu Imanari","Eddie Cummings","Gary Tonon"],"notes":"Named after Masakazu 'Tobikan Judan' Imanari. A spinning or cartwheel motion from standing that lands in ashi garami or similar leg entanglement. Spectacular and effective at elite levels. Requires significant practice to execute safely.","position_entered_from":["Standing"],"style_association":["No-gi submission wrestling","Leg lock systems"]},{"id":103,"name":"Guard pull","aka":["Pulling guard","jumping guard"],"category":"Takedown & Throw","subcategory":"Guard entry","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Closed guard","Open guard","Collar-sleeve guard","DLR guard"],"common_setups":["Grip opponent \u2192 sit to guard (seated pull)","Grip \u2192 jump \u2192 close guard in air","Collar-sleeve grips established \u2192 pull to collar-sleeve guard"],"primary_counters":["Immediately pass \u2014 sitting to guard position before guard is established","Stay standing and pass","Turn away and not allow collar grips"],"notable_practitioners":["Rafael Mendes","Paulo Miyao","Cobrinha"],"notes":"Common in sport BJJ to establish a preferred guard position. Controversial in self-defense contexts \u2014 putting yourself on your back has tactical disadvantages outside of sport. In IBJJF, pulling guard means you are on the bottom for points. The seated pull is preferred over jumping guard as it's saf","position_entered_from":["Standing"],"style_association":["Sport BJJ","IBJJF gi competition"]},{"id":104,"name":"Upa / bridge and roll","aka":["Upa escape","trap and roll"],"category":"Escape & Recovery","subcategory":"Mount escape","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Mount escape elbow-knee","Mount position","Half guard recovery"],"common_setups":["Mount \u2192 trap one arm and foot on same side \u2192 bridge explosively \u2192 roll to top","High mount \u2192 bridge when opponent leans \u2192 roll"],"primary_counters":["Post the free arm","Move hips to the side of the bridge","Go to high mount before trap is established"],"notable_practitioners":["Rickson Gracie","Royce Gracie"],"notes":"The fundamental mount escape. Trap the arm and same-side foot, then bridge explosively to one side. The trapped foot prevents the passer from posting to stop the roll. Must bridge at a diagonal angle \u2014 straight bridge rarely works. Best executed before opponent establishes high mount.","position_entered_from":["Mount bottom"],"style_association":["All styles","Traditional BJJ"]},{"id":105,"name":"Elbow-knee escape","aka":["Shrimping escape","elbow escape"],"category":"Escape & Recovery","subcategory":"Mount escape","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Mount bottom","Half guard recovery","Full guard recovery","Bridge and roll"],"common_setups":["Mount \u2192 frame with elbows against hips \u2192 shrimp to side \u2192 knee into space \u2192 recover guard","Create space with bridge \u2192 insert knee \u2192 full guard or half guard"],"primary_counters":["S-mount to maintain position when elbow pushes in","Drive the knee back down with shin","Chest-to-chest pressure to prevent shrimping"],"notable_practitioners":["Rickson Gracie","Roger Gracie"],"notes":"The second fundamental mount escape \u2014 frame and shrimp. Create space with a frame on the hips, shrimp sideways, insert knee to create half guard or full guard. Often combined with bridge \u2014 bridge to create space, then immediately shrimp.","position_entered_from":["Mount bottom","Side control bottom"],"style_association":["All styles","Traditional BJJ"]},{"id":106,"name":"Side control escape","aka":["Side control escape","guard recovery from side control"],"category":"Escape & Recovery","subcategory":"Side control escape","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Side control top","Half guard recovery","Turtle position","Guard recovery"],"common_setups":["Frame against neck and hip \u2192 shrimp away \u2192 knee to half guard or full guard","Bridge to create space \u2192 turn into opponent \u2192 come to knees","Underhook near arm \u2192 sit up \u2192 come to knees \u2192 turtle or shots"],"primary_counters":["Crossface to prevent framing and shrimping","Underhook to flatten","Move to mount when bridge occurs"],"notable_practitioners":["Rickson Gracie","Keenan Cornelius"],"notes":"Frame under the chin and on the hip simultaneously \u2014 one frame each. Shrimp away from the frame to create space. Coming to knees (turtle) is often safer than trying to recover guard directly. The underhook route: underhook near arm \u2192 sit up \u2192 technical stand-up or shot.","position_entered_from":["Side control bottom"],"style_association":["All styles"]},{"id":107,"name":"Back escape","aka":["Back mount escape","seatbelt strip escape"],"category":"Escape & Recovery","subcategory":"Back escape","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Back mount","Body triangle","Rear naked choke defense","Guard recovery"],"common_setups":["Seatbelt grip \u2192 two-on-one the top arm \u2192 strip it \u2192 shoulder walk \u2192 turn to face","Hip escape: pinch knees \u2192 slide hips out to one side \u2192 face opponent \u2192 guard"],"primary_counters":["Re-establish seatbelt grip","Squeeze hooks to prevent hip slide","Move to body triangle to prevent hip escape"],"notable_practitioners":["Rickson Gracie","Gordon Ryan (teaching)"],"notes":"Strip the top seatbelt arm using two-on-one grip, then shoulder walk to face opponent \u2014 or hip escape to slide out sideways. The timing must be precise \u2014 defending the choke while escaping simultaneously. Always keep chin tucked to prevent RNC. Sliding out to the side of the bottom hook is the most ","position_entered_from":["Back mount bottom"],"style_association":["All styles"]},{"id":108,"name":"Granby roll","aka":["Granby roll","technical stand-up roll"],"category":"Escape & Recovery","subcategory":"Guard recovery / back escape","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Turtle position","Side control escape","Guard recovery","Back escape"],"common_setups":["Turtle \u2192 opponent attacks \u2192 invert forward over shoulder \u2192 come to guard","Side control \u2192 create space \u2192 granby roll to guard","Back mount \u2192 slip hooks \u2192 granby away"],"primary_counters":["Maintain weight on top of opponent through the roll","Circle with the roll to stay on top","Block with hips during the roll"],"notable_practitioners":["Jake Shields","Keenan Cornelius"],"notes":"A forward shoulder roll that creates distance and angle. Named after Granby wrestling program. Must roll over the shoulder at a diagonal \u2014 not straight forward. Creates enough space to come to guard or to create a scramble. Essential skill for defending turtle attacks.","position_entered_from":["Turtle","Side control bottom","Back mount"],"style_association":["Wrestling-base BJJ","Turtle defense specialists"]},{"id":109,"name":"Hitchhiker escape","aka":["Hitchhiker escape","armbar escape roll-out"],"category":"Escape & Recovery","subcategory":"Submission escape","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Elbow","risk_level":"High","related_techniques":["Armbar","Guard recovery","Mount escape"],"common_setups":["Armbar locked \u2192 rotate thumb toward opponent \u2192 roll toward the thumb direction \u2192 come on top"],"primary_counters":["Adjust angle to prevent rotation","Squeeze knees to keep arm trapped","Finish before rotation occurs"],"notable_practitioners":["Keenan Cornelius"],"notes":"When caught in armbar, rotating the arm so the thumb points toward the opponent allows a roll-through escape. The arm momentarily faces a dangerous angle \u2014 must execute smoothly to avoid injury. Timing is crucial \u2014 too early and opponent adjusts; too late and elbow injury occurs.","position_entered_from":["Armbar defense"],"style_association":["All styles","Competitive BJJ"]},{"id":110,"name":"Leg entanglement escape","aka":["Heel hook defense","ashi garami escape"],"category":"Escape & Recovery","subcategory":"Leg lock defense","skill_level":"Advanced","gi_nogi":"Both","ruleset_legality":"All","body_target":"Knee","risk_level":"High","related_techniques":["Heel hook","Ashi garami","Ankle lock","50/50"],"common_setups":["Heel hook threatened \u2192 engage the leg \u2192 step over opponent's top leg \u2192 re-shell","Ankle lock threatened \u2192 sit up and turn hips into opponent","50/50 escape \u2192 disengage and create distance"],"primary_counters":["Maintain position","Finish quickly before defense is established"],"notable_practitioners":["Gordon Ryan (teaching)","John Danaher (teaching)"],"notes":"The fundamental heel hook defense is the step-over / re-shell: when heel hook is threatened, step the free leg over the opponent's top leg and rotate the body to remove the heel cup. The knee line concept \u2014 protecting the knee from rotation \u2014 is the core principle. Never pull the foot away from a he","position_entered_from":["Ashi garami bottom","Heel hook defense"],"style_association":["Danaher leg lock defense","No-gi BJJ"]},{"id":111,"name":"Sit-out / switch","aka":["Sit-out","stand-up in base"],"category":"Escape & Recovery","subcategory":"Turtle escape","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Turtle position","Guard recovery","Granby roll","Technical stand-up"],"common_setups":["Turtle \u2192 post foot \u2192 sit through away from opponent \u2192 come to standing or seated guard","Referee position bottom \u2192 explosively sit through and face opponent"],"primary_counters":["Maintain chest-to-back contact","Block with hips","Back step to follow"],"notable_practitioners":["Jake Shields","Ben Askren"],"notes":"Pure wrestling escape from turtle. Post one hand and one foot, then drive through to a sitting position facing away from opponent, or continue to a full stand. Highly effective when opponent is riding on top of turtle without a full back control.","position_entered_from":["Turtle","Referee's position (wrestling)"],"style_association":["Wrestling-base BJJ","No-gi BJJ"]},{"id":112,"name":"Technical stand-up","aka":["Technical stand-up","base stand-up"],"category":"Escape & Recovery","subcategory":"Guard recovery / standing","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Takedown defense","Guard recovery","Sit-up guard"],"common_setups":["Seated guard \u2192 post one hand \u2192 foot steps up on same side \u2192 stand up in base","Guard bottom \u2192 push knee \u2192 create space \u2192 technical stand-up"],"primary_counters":["Chase and maintain connection during stand-up","Drive into opponent during stand-up","Immediate takedown as they stand"],"notable_practitioners":["Anderson Silva","Jon Jones"],"notes":"The fundamental way to return to standing from the ground. Post the hand, step the same-side foot up, then drive from the heel to stand while keeping your hand on the mat for base. The hand comes off the mat last \u2014 maintaining base throughout.","position_entered_from":["Bottom guard","Seated","Turtle"],"style_association":["All styles","MMA","Self-defense"]},{"id":113,"name":"Traditional / Gracie BJJ","aka":["Gracie BJJ","self-defense BJJ"],"category":"Style & Meta-system","subcategory":"Complete system","skill_level":"Beginner","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Closed guard","Mount","Rear naked choke","Americana","Self-defense curriculum"],"common_setups":["Closed guard as primary offense","Mount as primary top submission platform","Self-defense scenarios \u2014 clinch, standing, groundwork"],"primary_counters":["Sport-specialized games with narrow technical focus"],"notable_practitioners":["Rickson Gracie","Roger Gracie","Royce Gracie"],"notes":"The original system developed by the Gracie family from Judo and jiu-jitsu. Emphasizes leverage and technique over athleticism, making it effective for smaller practitioners. Prioritizes self-defense scenarios. Still taught at Gracie academies worldwide. Roger Gracie is considered the purest express","position_entered_from":["Any"],"style_association":["Gracie family","Helio Gracie","Carlos Gracie"]},{"id":114,"name":"Sport BJJ (IBJJF)","aka":["Competition BJJ","sport jiu-jitsu"],"category":"Style & Meta-system","subcategory":"Competitive system","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"Gi IBJJF / No-gi IBJJF","body_target":"Full body","risk_level":"Low","related_techniques":["All gi techniques","Guard systems","Passing systems"],"common_setups":["Guard pulling \u2192 offensive guard game","Guard passing \u2192 top control \u2192 submissions","Strategic points accumulation"],"primary_counters":["Submission-only game \u2014 IBJJF allows stalling tactics"],"notable_practitioners":["Marcus Buchecha","Leandro Lo","Roger Gracie"],"notes":"The dominant competitive format globally. Points awarded for: takedown (2), sweep (2), knee on belly (2), mount (4), back control (4), guard pass (3). Heel hooks banned at most levels. Stalling and strategic play around points is common \u2014 sometimes criticized for producing non-finishing matches. Wor","position_entered_from":["Any"],"style_association":["IBJJF competitors","Most major academies worldwide"]},{"id":115,"name":"ADCC / submission wrestling system","aka":["ADCC game","no-gi submission wrestling"],"category":"Style & Meta-system","subcategory":"Competitive system","skill_level":"Elite","gi_nogi":"No-gi only","ruleset_legality":"ADCC","body_target":"Full body","risk_level":"Medium","related_techniques":["All no-gi techniques","Leg lock systems","Takedowns"],"common_setups":["Takedowns valued \u2014 no guard pull stalling","Heel hooks and leg locks integral","Submission finish prioritized"],"primary_counters":["IBJJF-focused game with no leg lock or takedown development"],"notable_practitioners":["Gordon Ryan","Marcelo Garcia","Davi Ramos"],"notes":"The most prestigious no-gi competition in the world. No points in first half \u2014 submission only. Points scored in second half include takedowns. Heel hooks legal for adults. Produces the most well-rounded grapplers since takedowns, guard, passing, and leg locks are all required. Gordon Ryan is widely","position_entered_from":["Any"],"style_association":["Danaher Death Squad","ADCC champions"]},{"id":116,"name":"Danaher Death Squad system","aka":["DDS","Danaher system"],"category":"Style & Meta-system","subcategory":"Modern system","skill_level":"Elite","gi_nogi":"No-gi primary","ruleset_legality":"ADCC / Submission only","body_target":"Full body","risk_level":"High","related_techniques":["Ashi garami","Heel hook","Saddle","Back mount","RDLR"],"common_setups":["RDLR \u2192 SLX \u2192 ashi garami \u2192 heel hook system","Back take system via arm drag / snap down / leg entanglements","Passing: leg drag \u2192 headquarters \u2192 knee slice"],"primary_counters":["Guard pulling / IBJJF game with no leg lock exposure"],"notable_practitioners":["Gordon Ryan","John Danaher","Eddie Cummings"],"notes":"John Danaher systematized leg locks and back takes into the most successful competitive system in modern no-gi grappling history. Key innovations: treating leg locks as a positional system (not just opportunistic), the knee line concept, systematic back attack sequences. Gordon Ryan is the primary p","position_entered_from":["Any"],"style_association":["John Danaher","Gordon Ryan","Eddie Cummings"]},{"id":117,"name":"10th Planet Jiu-Jitsu","aka":["10th Planet","Eddie Bravo system"],"category":"Style & Meta-system","subcategory":"Modern system","skill_level":"Advanced","gi_nogi":"No-gi primary","ruleset_legality":"Submission only primary","body_target":"Full body","risk_level":"Low","related_techniques":["Rubber guard","Lockdown","Twister","Gogoplata","Electric chair"],"common_setups":["Rubber guard \u2192 mission control \u2192 gogoplata / triangle / omoplata","Lockdown half guard \u2192 old school / electric chair / back take","Twister system from back"],"primary_counters":["Gi game \u2014 lockdown less effective in gi","Strong posture game"],"notable_practitioners":["Eddie Bravo","Geo Martinez","Richie Martinez"],"notes":"Eddie Bravo's revolutionary no-gi system developed from his ADCC 2003 win over Royler Gracie using the twister. Built on unique nomenclature and concepts: mission control, rubber guard, lockdown, twister. Highly influential in MMA \u2014 Tony Ferguson is the most prominent MMA practitioner. 10th Planet h","position_entered_from":["Any"],"style_association":["Eddie Bravo","10th Planet academies worldwide"]},{"id":118,"name":"Pressure / top game system","aka":["Pressure passing","top game BJJ"],"category":"Style & Meta-system","subcategory":"Passing / control system","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Over-under pass","Knee slice pass","Smash pass","Side control","Mount"],"common_setups":["Heavy crossface and underhook control","Flatten opponent \u2192 smash pass \u2192 side control \u2192 mount","Pressure-based passing: over-under, knee slice, knee-on-belly"],"primary_counters":["Active, flexible guard game with multiple sweeps","Standing and circling opponent"],"notable_practitioners":["Xande Ribeiro","Bernardo Faria","Tom DeBlass"],"notes":"Philosophy: control position through weight and pressure before seeking submission. Top practitioners in this style are often physically strong and heavy \u2014 they use gravity as a weapon. Highly effective in gi and at heavier weight classes. Less dependent on flexibility or agility than open guard / i","position_entered_from":["Any standing or top position"],"style_association":["Xande Ribeiro system","Bernardo Faria system","Tom DeBlass"]},{"id":119,"name":"Leg lock system (modern)","aka":["Leg lock game","lower body attack system"],"category":"Style & Meta-system","subcategory":"Submission system","skill_level":"Advanced","gi_nogi":"No-gi primary","ruleset_legality":"ADCC / Submission only","body_target":"Knee","risk_level":"High","related_techniques":["Heel hook","Ashi garami","Saddle","50/50","Kneebar","Toehold"],"common_setups":["RDLR \u2192 SLX / ashi \u2192 heel hook sequence","Passing attempt caught \u2192 leg entanglement entered","Guard pull directly to ashi garami"],"primary_counters":["Leg lock defense / knee line concept","Jump over to avoid ashi entries","Strong passing game to avoid guard leg lock entries"],"notable_practitioners":["Gordon Ryan","Craig Jones","Lachlan Giles"],"notes":"The systematic approach to leg locks as positions rather than opportunistic attacks. Key insight: the position (ashi garami, saddle) matters more than the specific submission \u2014 from a dominant leg position, multiple submissions are available. Completely transformed no-gi BJJ over the 2015-2025 decad","position_entered_from":["Any leg entanglement"],"style_association":["Danaher Death Squad","Craig Jones system","Lachlan Giles"]},{"id":120,"name":"Modern DLR / berimbolo system","aka":["DLR system","Mendes system"],"category":"Style & Meta-system","subcategory":"Guard system","skill_level":"Elite","gi_nogi":"Gi primary","ruleset_legality":"Gi IBJJF / All","body_target":"Full body","risk_level":"Low","related_techniques":["De La Riva guard","Berimbolo","Collar-sleeve guard","Back take"],"common_setups":["Collar-sleeve \u2192 DLR hook \u2192 berimbolo \u2192 back take","DLR \u2192 sweep or back take","Multiple inversion sequences from DLR"],"primary_counters":["Specific anti-berimbolo passing","Pressure passing to avoid DLR entry"],"notable_practitioners":["Rafael Mendes","Guilherme Mendes","Paulo Miyao"],"notes":"The Mendes Brothers and subsequently the Miyao Brothers transformed gi competition with systematic berimbolo and DLR-based back takes. This system dominated IBJJF competition from roughly 2012-2018. Required high flexibility and technical precision \u2014 not accessible to beginners. Still highly relevan","position_entered_from":["Any seated guard"],"style_association":["Mendes Brothers","Miyao Brothers","Art of Jiu-Jitsu"]},{"id":121,"name":"Wrestling-base BJJ","aka":["Wrestling BJJ","top pressure game"],"category":"Style & Meta-system","subcategory":"Complete system","skill_level":"Intermediate","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["Double leg","Single leg","Dogfight","WT half guard","Arm drag"],"common_setups":["Takedown \u2192 top position \u2192 pressure pass \u2192 submissions","Dogfight / WT half back take system","Cradle and mat returns"],"primary_counters":["Active, technical guard game"],"notable_practitioners":["Ben Askren","Khabib Nurmagomedov","Jake Shields"],"notes":"Wrestling credentials translate powerfully into BJJ \u2014 takedown ability forces opponents to engage from bottom. Wrestling-base BJJers typically have superior top pressure and mat returns. The dogfight/WT half position is where wrestling and BJJ intersect most naturally. Most dominant MMA grappling st","position_entered_from":["Any"],"style_association":["Wrestlers transitioning to BJJ","MMA fighters"]},{"id":122,"name":"Judo base BJJ","aka":["Judo BJJ","throwing BJJ"],"category":"Style & Meta-system","subcategory":"Complete system","skill_level":"Intermediate","gi_nogi":"Gi primary","ruleset_legality":"All","body_target":"Full body","risk_level":"Medium","related_techniques":["Osoto gari","Seoi nage","O-goshi","Uchi mata","Harai goshi"],"common_setups":["Grips \u2192 throw \u2192 immediate transition to newaza (ground)","Osoto gari \u2192 side control","Seoi nage \u2192 mount transition"],"primary_counters":["Guard pulling to negate throwing game","No-gi context removes grip advantage"],"notable_practitioners":["Ronda Rousey","Hector Lombard","Travis Stevens"],"notes":"Judoka who transition to BJJ bring world-class throwing and grip-fighting. The transition from throw to ground is the key skill gap \u2014 judo newaza rules are more restrictive than BJJ, so judoka must develop their ground game. Throws are extremely difficult to defend against from trained judoka.","position_entered_from":["Standing"],"style_association":["Judo crossover practitioners","Gi BJJ specialists"]},{"id":123,"name":"Submission only / EBI ruleset game","aka":["Sub only","EBI game"],"category":"Style & Meta-system","subcategory":"Competitive system","skill_level":"Advanced","gi_nogi":"No-gi primary","ruleset_legality":"Submission only","body_target":"Full body","risk_level":"High","related_techniques":["All submission techniques","Leg lock systems","Back mount system"],"common_setups":["Leg locks as primary weapons","Back takes as primary control","Overtime tiebreakers: back mount defense vs escape"],"primary_counters":["Stall-heavy points-based game"],"notable_practitioners":["Eddie Cummings","Garry Tonon","Craig Jones"],"notes":"EBI overtime format: if no submission in regulation, combatants go to overtime alternating between spider web (offense) and back mount (offense). First to submit or escape wins. Emphasizes submission finishing and escape ability over points strategy. Has produced some of the most exciting and techni","position_entered_from":["Any"],"style_association":["Eddie Bravo Invitational","Polaris","Who's #1"]},{"id":124,"name":"Open guard specialist system","aka":["Open guard game","multiple guard layers"],"category":"Style & Meta-system","subcategory":"Guard system","skill_level":"Elite","gi_nogi":"Both","ruleset_legality":"All","body_target":"Full body","risk_level":"Low","related_techniques":["De La Riva guard","Spider guard","Butterfly guard","X-guard","Collar-sleeve"],"common_setups":["Multiple interconnected guard systems \u2014 DLR, spider, butterfly, X-guard","Guard transitions to deny passing","Attacks from multiple guard angles"],"primary_counters":["Pressure passing \u2014 slow the guard down","Submission threats that penalize guard play (wristlock, calf slicer)"],"notable_practitioners":["Cobrinha","Rafael Mendes","Michael Langhi"],"notes":"Philosophy: maintain guard through transitions between multiple systems rather than committing to one. Each guard type addresses specific pass attempts. Cobrinha is perhaps the master of this approach \u2014 fluently transitioning between guards while constantly threatening sweeps and submissions.","position_entered_from":["Guard bottom"],"style_association":["Cobrinha","Rafael Mendes","Lucas Lepri system"]}];

function buildGraph() {
  const byName = {};
  DATA.forEach(t => { byName[t.name.toLowerCase()] = t.id; });
  const adj = {};
  DATA.forEach(t => { adj[t.id] = []; });
  DATA.forEach(t => {
    (t.related_techniques||[]).forEach(rname => {
      const rid = byName[rname.toLowerCase()];
      if (rid && rid !== t.id && !adj[t.id].includes(rid)) {
        adj[t.id].push(rid);
        if (!adj[rid].includes(t.id)) adj[rid].push(t.id);
      }
    });
  });
  return adj;
}

// ─── Arsenal context ─────────────────────────────────────────────────────────
const Ctx = createContext(null);
const useA = () => useContext(Ctx);

function Provider({ children }) {
  const [store, setStore] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tg_playbook_v1")) || { techs:{}, flows:[], belt:"" }; }
    catch { return { techs:{}, flows:[], belt:"" }; }
  });
  const persist = fn => setStore(prev => {
    const next = typeof fn === "function" ? fn(prev) : fn;
    try { localStorage.setItem("tg_playbook_v1", JSON.stringify(next)); } catch {}
    return next;
  });
  const rate     = (id,prof,status,notes) => persist(p=>({...p,techs:{...p.techs,[id]:{proficiency:prof,status,notes:notes||""}}}));
  const saveFlow = (name,path) => persist(p=>({...p,flows:[...p.flows,{id:Date.now()+"",name,path,createdAt:new Date().toISOString()}]}));
  const delFlow  = fid => persist(p=>({...p,flows:p.flows.filter(f=>f.id!==fid)}));
  const setBelt  = belt => persist(p=>({...p,belt}));
  return <Ctx.Provider value={{store,rate,saveFlow,delFlow,setBelt}}>{children}</Ctx.Provider>;
}

// ─────────────────────────────────────────────────────────────────────────────
// ONBOARDING — Belt selector + starting position picker
// Design spec §5: segment by belt at first launch, each feels made for them
// ─────────────────────────────────────────────────────────────────────────────
const BELT_CONFIG = {
  White:  { color:"#f5f5f5", hint:"Start with the most important finish and work backward.", startIds:[1,40,57] },
  Blue:   { color:"#3b82f6", hint:"Choose where your best position begins.", startIds:null },
  Purple: { color:"#8b5cf6", hint:"Choose where your best position begins.", startIds:null },
  Brown:  { color:"#92400e", hint:"Map your full system from any position.", startIds:null },
  Black:  { color:"#111",    hint:"Map your full system from any position.", startIds:null },
};

// Curated starting positions for position picker
const START_POSITIONS = [
  { id:40,  label:"Closed Guard",  icon:"◎" },
  { id:41,  label:"Half Guard",    icon:"◑" },
  { id:57,  label:"Back Mount",    icon:"⊙" },
  { id:58,  label:"Side Control",  icon:"▣" },
  { id:42,  label:"Butterfly",     icon:"⊗" },
  { id:100, label:"Standing",      icon:"↑" },
];

function BeltSelector({ onSelect }) {
  const belts = ["White","Blue","Purple","Brown","Black"];
  const beltColors = { White:"#e5e5e5", Blue:"#3b82f6", Purple:"#8b5cf6", Brown:"#92400e", Black:"#222" };
  return (
    <div style={{
      position:"absolute",inset:0,display:"flex",flexDirection:"column",
      alignItems:"center",justifyContent:"center",padding:"32px 28px",
      background:"#0a0a0a",zIndex:500,
    }}>
      {/* Logo */}
      <div style={{marginBottom:40,textAlign:"center"}}>
        <div style={{
          width:48,height:48,borderRadius:12,margin:"0 auto 14px",
          background:"linear-gradient(135deg,#22c55e,#16a34a)",
          display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:22,fontWeight:900,color:"#fff",fontFamily:"'Barlow Condensed',sans-serif",
        }}>T</div>
        <div style={{fontSize:22,fontWeight:700,color:"#f0f0f0",fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:"0.08em"}}>TAPGUARD</div>
        <div style={{fontSize:11,color:"#2a2a2a",letterSpacing:"0.15em",marginTop:2}}>THE PLAYBOOK</div>
      </div>

      <div style={{
        fontSize:26,fontWeight:700,color:"#f0f0f0",
        fontFamily:"'Barlow Condensed',sans-serif",
        textAlign:"center",marginBottom:6,lineHeight:1.2,
      }}>What belt are you?</div>
      <div style={{fontSize:13,color:"#444",marginBottom:32,textAlign:"center",fontFamily:"'DM Sans',sans-serif"}}>
        We'll tailor your experience
      </div>

      <div style={{width:"100%",maxWidth:300,display:"flex",flexDirection:"column",gap:10}}>
        {belts.map(belt => (
          <button key={belt} onClick={()=>{haptic(8);onSelect(belt);}} style={{
            width:"100%",padding:"16px 24px",borderRadius:14,
            border:`1.5px solid ${beltColors[belt]}55`,
            background:`${beltColors[belt]}11`,
            color:beltColors[belt]==="#e5e5e5"?"#e5e5e5":beltColors[belt],
            cursor:"pointer",
            fontFamily:"'Barlow Condensed',sans-serif",
            fontSize:18,fontWeight:700,letterSpacing:"0.06em",
            textAlign:"left",display:"flex",alignItems:"center",justifyContent:"space-between",
            WebkitTapHighlightColor:"transparent",
          }}>
            <div style={{display:"flex",alignItems:"center",gap:14}}>
              <div style={{
                width:20,height:8,borderRadius:2,
                background:beltColors[belt],opacity:0.85,flexShrink:0,
              }}/>
              {belt} Belt
            </div>
            <span style={{fontSize:16,opacity:0.4}}>›</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function StartingPositionPicker({ belt, byId, onSelect, onSkip }) {
  const cfg = BELT_CONFIG[belt];
  const beltColors = { White:"#e5e5e5", Blue:"#3b82f6", Purple:"#8b5cf6", Brown:"#92400e", Black:"#888" };
  const beltColor = beltColors[belt] || "#888";
  const isAdvanced = belt==="Brown" || belt==="Black";

  return (
    <div style={{
      position:"absolute",inset:0,display:"flex",flexDirection:"column",
      background:"#0a0a0a",zIndex:500,padding:"0 0 env(safe-area-inset-bottom,20px)",
    }}>
      <div style={{padding:"24px 24px 0",flexShrink:0}}>
        <div style={{
          fontSize:11,color:beltColor,fontWeight:700,textTransform:"uppercase",
          letterSpacing:"0.1em",marginBottom:12,
        }}>
          {belt} Belt
        </div>
        <div style={{
          fontSize:26,fontWeight:700,color:"#f0f0f0",
          fontFamily:"'Barlow Condensed',sans-serif",lineHeight:1.2,marginBottom:8,
        }}>
          {belt==="White" ? "Start here. This is the finish line." : "Where does your game start?"}
        </div>
        <div style={{fontSize:13,color:"#444",marginBottom:28,fontFamily:"'DM Sans',sans-serif",lineHeight:1.6}}>
          {cfg.hint}
        </div>
      </div>

      {belt==="White" ? (
        /* White belt: start from RNC and work backward */
        <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",padding:"0 24px"}}>
          <button onClick={()=>{haptic(8);onSelect(1);}} style={{
            padding:"20px 24px",borderRadius:16,
            border:"2px solid #e53e3e55",background:"#e53e3e11",
            cursor:"pointer",WebkitTapHighlightColor:"transparent",
            textAlign:"left",width:"100%",
          }}>
            <div style={{fontSize:11,color:"#e53e3e",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:6}}>Start here</div>
            <div style={{fontSize:22,fontWeight:700,color:"#f0f0f0",fontFamily:"'Barlow Condensed',sans-serif",marginBottom:4}}>Rear Naked Choke</div>
            <div style={{fontSize:13,color:"#555",fontFamily:"'DM Sans',sans-serif"}}>The most important finish in BJJ. Explore what leads here.</div>
          </button>
          <div style={{textAlign:"center",marginTop:20}}>
            <button onClick={onSkip} style={{fontSize:13,color:"#333",background:"none",border:"none",cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>
              I know techniques — let me search →
            </button>
          </div>
        </div>
      ) : (
        /* Blue+ belt: choose from position grid */
        <div style={{flex:1,overflowY:"auto",padding:"0 16px",WebkitOverflowScrolling:"touch"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,paddingBottom:20}}>
            {START_POSITIONS.map(pos => {
              const tech = byId[pos.id];
              const col = tech ? catColor(tech) : "#888";
              return (
                <button key={pos.id} onClick={()=>{haptic(8);onSelect(pos.id);}} style={{
                  padding:"18px 14px",borderRadius:14,
                  border:`1.5px solid ${col}44`,background:`${col}0d`,
                  cursor:"pointer",textAlign:"left",
                  WebkitTapHighlightColor:"transparent",
                }}>
                  <div style={{fontSize:20,marginBottom:8,opacity:0.5}}>{pos.icon}</div>
                  <div style={{fontSize:15,fontWeight:700,color:"#f0f0f0",fontFamily:"'Barlow Condensed',sans-serif"}}>{pos.label}</div>
                  {tech && <div style={{fontSize:10,color:col,marginTop:3,textTransform:"uppercase",letterSpacing:"0.05em",fontWeight:600}}>{tech.subcategory}</div>}
                </button>
              );
            })}
          </div>
          {isAdvanced && (
            <div style={{textAlign:"center",paddingBottom:16}}>
              <button onClick={onSkip} style={{fontSize:13,color:"#333",background:"none",border:"none",cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}}>
                Search all techniques →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DIAMOND CHAIN CANVAS
// Layout: focused node center. Up to 6 immediate neighbors at fixed diamond
// positions. Each neighbor's own connections shown as faded ghost cards behind
// them — creating the depth/fade-off effect from the sketch.
// Touch: tap spoke → navigate (becomes center). Tap center → detail sheet.
// ─────────────────────────────────────────────────────────────────────────────
const MAX_SPOKES = 6;

// Diamond positions: 6 slots arranged in a true hexagon from center
// Angles chosen to fill the screen naturally on portrait mobile
// 0=right, 90=bottom, 180=left, 270=top (CSS transform convention)
function diamondAngles(n) {
  if (n === 0) return [];
  if (n === 1) return [270];                           // top only
  if (n === 2) return [270, 90];                      // top, bottom
  if (n === 3) return [270, 150, 30];                 // top, bottom-left, bottom-right
  if (n === 4) return [270, 30, 150, 90];             // top, right, left, bottom
  if (n === 5) return [270, 18, 126, 234, 342];       // pentagon from top  -- avoid perfect left/right clip
  return       [270, 330, 30, 90, 150, 210];          // hexagon from top — natural diamond shape
}

// Card size constants (pt)
const CW = 172, CH = 92;   // center node
const SW = 148, SH = 64;   // spoke (L1) node
const GW = 100, GH = 44;   // ghost (L2) node — faded

// Spoke ring radius and ghost ring radius
const R1 = 158;  // center → spoke
const R2 = 108;  // spoke  → ghost (relative to spoke, not center)

function DiamondCanvas({ focusId, path, adj, byId, store, onNavigate, onOpenDetail, expandedId, setExpandedId }) {
  const tech = byId[focusId];
  if (!tech) return null;

  const col = catColor(tech);
  const allNeighbors = (adj[focusId] || []).map(id => byId[id]).filter(Boolean);

  // Progressive disclosure: 3 default, MAX_SPOKES when expanded
  const isExpanded   = expandedId === focusId;
  const visibleLimit = isExpanded ? MAX_SPOKES : Math.min(3, allNeighbors.length);
  const spokes       = allNeighbors.slice(0, visibleLimit);
  const overflow     = allNeighbors.length > MAX_SPOKES ? allNeighbors.length - MAX_SPOKES : 0;
  const showOverflow = !isExpanded && allNeighbors.length > 3;
  const totalSlots   = showOverflow ? spokes.length + 1 : spokes.length;
  const angles       = diamondAngles(totalSlots);

  return (
    <div style={{
      position: "absolute", inset: 0, overflow: "hidden",
      touchAction: "pan-y",
    }}>
      {/* ── DOT GRID ── */}
      <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }}>
        <defs>
          <pattern id="dg" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.75" fill="#181818"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dg)"/>
      </svg>

      {/* ── SVG LINES: center→spoke AND spoke→ghost ── */}
      <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none", zIndex:1 }}>
        <defs>
          {/* Radial mask: strong center, fades to nothing at edges */}
          <radialGradient id="rfade" cx="50%" cy="50%" r="48%">
            <stop offset="0%"   stopColor="#fff" stopOpacity="1"/>
            <stop offset="55%"  stopColor="#fff" stopOpacity="0.85"/>
            <stop offset="100%" stopColor="#fff" stopOpacity="0"/>
          </radialGradient>
          <mask id="rline"><rect width="100%" height="100%" fill="url(#rfade)"/></mask>
        </defs>
        <g mask="url(#rline)">
          {spokes.map((nb, i) => {
            const rad = (angles[i] * Math.PI) / 180;
            const sx  = 50 + (Math.cos(rad) * R1 / window.innerWidth)  * 100;
            const sy  = 50 + (Math.sin(rad) * R1 / window.innerHeight) * 100;
            const inPath = path.includes(nb.id);
            const lc = catColor(nb);

            // Ghost neighbors of this spoke
            const ghostIds = (adj[nb.id] || []).filter(gid => gid !== focusId && !spokes.find(s => s.id === gid));
            const gAngles  = diamondAngles(Math.min(ghostIds.length, 3));

            return (
              <g key={nb.id}>
                {/* Center → spoke line */}
                <line
                  x1="50%" y1="50%"
                  x2={`${sx}%`} y2={`${sy}%`}
                  stroke={inPath ? lc : "#252525"}
                  strokeWidth={inPath ? 2.5 : 1.5}
                  strokeDasharray={inPath ? "none" : "6 5"}
                  strokeOpacity={inPath ? 0.9 : 1}
                />
                {/* Spoke → ghost lines */}
                {ghostIds.slice(0, 3).map((gid, gi) => {
                  const grad = (gAngles[gi] * Math.PI) / 180;
                  // Ghost x/y relative to full viewport, offset from spoke position
                  const spokeAbsX = window.innerWidth  * sx / 100;
                  const spokeAbsY = window.innerHeight * sy / 100;
                  const gAbsX = spokeAbsX + Math.cos(grad) * R2;
                  const gAbsY = spokeAbsY + Math.sin(grad) * R2;
                  return (
                    <line key={gid}
                      x1={`${sx}%`} y1={`${sy}%`}
                      x2={`${(gAbsX / window.innerWidth)  * 100}%`}
                      y2={`${(gAbsY / window.innerHeight) * 100}%`}
                      stroke="#1e1e1e"
                      strokeWidth="1"
                      strokeDasharray="4 5"
                      strokeOpacity="0.6"
                    />
                  );
                })}
              </g>
            );
          })}
          {/* Subtle center rings */}
          <circle cx="50%" cy="50%" r="60"  fill="none" stroke={col} strokeWidth="1"   strokeOpacity="0.1"/>
          <circle cx="50%" cy="50%" r="40"  fill="none" stroke={col} strokeWidth="0.5" strokeOpacity="0.07"/>
        </g>
      </svg>

      {/* ── GHOST CARDS (L2 — faded, behind spokes) ── */}
      {spokes.map((nb, i) => {
        const rad    = (angles[i] * Math.PI) / 180;
        const sx     = 50 + (Math.cos(rad) * R1 / window.innerWidth)  * 100;
        const sy     = 50 + (Math.sin(rad) * R1 / window.innerHeight) * 100;
        const spokeAbsX = window.innerWidth  * sx / 100;
        const spokeAbsY = window.innerHeight * sy / 100;
        const ghostIds  = (adj[nb.id] || []).filter(gid => gid !== focusId && !spokes.find(s => s.id === gid));
        const gAngles   = diamondAngles(Math.min(ghostIds.length, 3));

        return ghostIds.slice(0, 3).map((gid, gi) => {
          const gt    = byId[gid]; if (!gt) return null;
          const grad  = (gAngles[gi] * Math.PI) / 180;
          const gAbsX = spokeAbsX + Math.cos(grad) * R2;
          const gAbsY = spokeAbsY + Math.sin(grad) * R2;
          const gc    = catColor(gt);

          return (
            <div key={`ghost-${nb.id}-${gid}`}
              onClick={e => { e.stopPropagation(); onNavigate(gid); }}
              style={{
                position: "absolute",
                left: gAbsX, top: gAbsY,
                transform: "translate(-50%,-50%)",
                width: GW, minHeight: GH,
                zIndex: 1,
                cursor: "pointer",
                WebkitTapHighlightColor: "transparent",
                userSelect: "none",
                opacity: 0.28,
                // Ghost cards fade in slightly after spokes
                animation: `spokeIn 0.32s cubic-bezier(0.34,1.2,0.64,1) ${i*60 + gi*30 + 120}ms both`,
              }}
            >
              <div style={{
                background: "#0e0e0e",
                border: `1px solid #222`,
                borderRadius: 10,
                padding: "7px 9px",
              }}>
                <div style={{
                  fontFamily: "'Barlow Condensed',sans-serif",
                  fontSize: 11, fontWeight: 700,
                  color: "#bbb", lineHeight: 1.2, marginBottom: 2,
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                }}>{gt.name}</div>
                <div style={{
                  fontSize: 8, color: gc, fontWeight: 700,
                  textTransform: "uppercase", letterSpacing: "0.05em",
                }}>{gt.subcategory}</div>
              </div>
            </div>
          );
        });
      })}

      {/* ── SPOKE CARDS (L1 — primary neighbors) ── */}
      {spokes.map((nb, i) => {
        const rad    = (angles[i] * Math.PI) / 180;
        const absX   = window.innerWidth  * 0.5 + Math.cos(rad) * R1;
        const absY   = window.innerHeight * 0.5 + Math.sin(rad) * R1;
        const nbCol  = catColor(nb);
        const inPath = path.includes(nb.id);
        const prof   = store.techs?.[nb.id]?.proficiency || 0;

        return (
          <div key={nb.id}
            onClick={e => { e.stopPropagation(); onNavigate(nb.id); }}
            style={{
              position: "absolute",
              left: absX, top: absY,
              transform: "translate(-50%,-50%)",
              width: SW, zIndex: 3,
              cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
              userSelect: "none",
              animation: `spokeIn 0.28s cubic-bezier(0.34,1.36,0.64,1) ${i * 55}ms both`,
            }}
          >
            <div style={{
              background: inPath ? `${nbCol}18` : "#111",
              border: `1.5px solid ${inPath ? nbCol : "#242424"}`,
              borderRadius: 12,
              padding: "9px 11px",
              boxShadow: inPath
                ? `0 0 0 2px ${nbCol}28, 0 4px 20px #000a`
                : "0 3px 16px #000a",
              position: "relative", overflow: "hidden",
              transition: "border-color 0.18s, box-shadow 0.18s",
              minHeight: SH,
            }}>
              {inPath && (
                <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:nbCol }}/>
              )}
              <div style={{
                fontFamily: "'Barlow Condensed',sans-serif",
                fontSize: 14, fontWeight: 700,
                color: inPath ? "#f5f5f5" : "#d0d0d0",
                lineHeight: 1.2, marginBottom: 3,
              }}>{nb.name}</div>
              <div style={{ display:"flex", alignItems:"center", gap:5 }}>
                <span style={{
                  fontSize: 9, color: nbCol, fontWeight: 700,
                  textTransform: "uppercase", letterSpacing: "0.06em",
                  overflow: "hidden", textOverflow: "ellipsis",
                  whiteSpace: "nowrap", maxWidth: 95,
                }}>{nb.subcategory}</span>
                {prof > 0 && (
                  <span style={{
                    marginLeft: "auto", fontSize: 10, fontWeight: 800,
                    color: profColor(prof), fontFamily: "'Barlow Condensed',sans-serif", flexShrink: 0,
                  }}>{prof}</span>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* "+N more" pill when collapsed */}
      {showOverflow && (() => {
        const i   = spokes.length;
        const rad = (angles[i] * Math.PI) / 180;
        const ax  = window.innerWidth  * 0.5 + Math.cos(rad) * R1;
        const ay  = window.innerHeight * 0.5 + Math.sin(rad) * R1;
        const remaining = allNeighbors.length - spokes.length;
        return (
          <div
            onClick={e => { e.stopPropagation(); setExpandedId(focusId); }}
            style={{
              position: "absolute", left: ax, top: ay,
              transform: "translate(-50%,-50%)",
              zIndex: 3, cursor: "pointer",
              WebkitTapHighlightColor: "transparent",
              animation: `spokeIn 0.28s cubic-bezier(0.34,1.36,0.64,1) ${i * 55}ms both`,
            }}
          >
            <div style={{
              background: "#0f0f0f",
              border: "1.5px dashed #2e2e2e",
              borderRadius: 12,
              padding: "11px 16px",
              minWidth: 80, minHeight: 44,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{
                fontSize: 13, color: "#484848",
                fontFamily: "'DM Sans',sans-serif", fontWeight: 600,
              }}>+{remaining} more</span>
            </div>
          </div>
        );
      })()}

      {/* ── CENTER FOCUS CARD ── */}
      <div style={{
        position: "absolute", left: "50%", top: "50%",
        transform: "translate(-50%,-50%)",
        width: CW, zIndex: 10,
        animation: "centerIn 0.32s cubic-bezier(0.34,1.2,0.64,1) both",
      }}>
        {/* Pulse ring */}
        <div style={{
          position: "absolute", inset: -12, borderRadius: 24,
          border: `1.5px solid ${col}`, opacity: 0.18,
          animation: "pulse 2.6s ease-out infinite", pointerEvents: "none",
        }}/>

        <div
          onClick={() => { onOpenDetail(focusId); }}
          style={{
            background: "#161616",
            border: `2px solid ${col}`,
            borderRadius: 16, overflow: "hidden",
            boxShadow: `0 0 0 4px ${col}12, 0 8px 36px #000d`,
            cursor: "pointer",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <div style={{ height: 3, background: col, width: "100%" }}/>
          <div style={{ padding: "12px 14px 11px" }}>
            <div style={{
              fontFamily: "'Barlow Condensed',sans-serif",
              fontSize: 20, fontWeight: 700, color: "#f8f8f8",
              lineHeight: 1.15, marginBottom: 5,
            }}>{tech.name}</div>
            <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom: 8 }}>
              <span style={{ fontSize:10, color:col, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.08em" }}>{tech.category}</span>
              <span style={{ width:3, height:3, borderRadius:"50%", background:"#2a2a2a", flexShrink:0 }}/>
              <span style={{ fontSize:10, color:"#3a3a3a" }}>{tech.skill_level}</span>
              {(store.techs?.[focusId]?.proficiency || 0) > 0 && (
                <span style={{
                  marginLeft:"auto", fontSize:11, fontWeight:800,
                  color:profColor(store.techs[focusId].proficiency),
                  fontFamily:"'Barlow Condensed',sans-serif",
                }}>{store.techs[focusId].proficiency}/10</span>
              )}
            </div>
            {/* Proficiency bar */}
            {(store.techs?.[focusId]?.proficiency || 0) > 0 && (
              <div style={{ height:3, background:"#1a1a1a", borderRadius:2, overflow:"hidden", marginBottom:10 }}>
                <div style={{ height:"100%", width:`${(store.techs[focusId].proficiency||0)*10}%`, background:col, opacity:0.6, borderRadius:2 }}/>
              </div>
            )}
            {/* Action row */}
            <div style={{ display:"flex", gap:6, marginTop:2 }}>
              <div style={{
                flex:1, textAlign:"center", padding:"8px 0", borderRadius:8,
                background:`${col}22`, fontSize:11, fontWeight:700, color:col,
                fontFamily:"'DM Sans',sans-serif",
              }}>Details ›</div>
              <div style={{
                padding:"8px 10px", borderRadius:8,
                background:"#1e1e1e", color:"#444",
                fontSize:11, fontFamily:"'DM Sans',sans-serif",
                whiteSpace:"nowrap",
              }}>{allNeighbors.length} connected</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse    { 0%{transform:scale(1);opacity:.22} 65%{transform:scale(1.22);opacity:0} 100%{opacity:0} }
        @keyframes spokeIn  { from{transform:translate(-50%,-50%) scale(0.65);opacity:0} to{transform:translate(-50%,-50%) scale(1);opacity:1} }
        @keyframes centerIn { from{transform:translate(-50%,-50%) scale(0.82);opacity:0} to{transform:translate(-50%,-50%) scale(1);opacity:1} }
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PATH TRAIL — design spec §3 / §6c: BOTTOM position, 44pt height, left-edge
// gradient, long-press context, auto-scroll to current
// ─────────────────────────────────────────────────────────────────────────────
function PathTrail({ path, byId, focusId, onTap, onRemove, pathLabel }) {
  const scrollRef = useRef();
  // Auto-scroll to end when path grows
  useEffect(()=>{
    if(scrollRef.current) scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
  },[path.length]);

  if(!path.length) return null;
  return (
    <div style={{
      background:"#0d0d0d",
      borderTop:"1px solid #161616",
      flexShrink:0,
      position:"relative",
    }}>
      {/* Milestone micro-copy — design spec §4 */}
      {path.length===3&&(
        <div style={{
          textAlign:"center",padding:"5px 0 0",
          fontSize:11,color:"#22c55e",fontFamily:"'DM Sans',sans-serif",
          animation:"fadeIn 0.4s ease both",
        }}>Your game plan is taking shape ✓</div>
      )}
      {/* Fading left-edge gradient to indicate more content */}
      <div style={{
        position:"absolute",left:0,top:0,bottom:0,width:24,
        background:"linear-gradient(to right,#0d0d0d,transparent)",
        zIndex:2,pointerEvents:"none",
      }}/>
      <div ref={scrollRef} style={{
        display:"flex",alignItems:"center",
        // DESIGN SPEC §2: 44pt height minimum
        minHeight:44,
        overflowX:"auto",WebkitOverflowScrolling:"touch",
        scrollbarWidth:"none",
        padding:"0 16px",gap:0,
      }}>
        {path.map((id,i)=>{
          const t=byId[id]; if(!t) return null;
          const col=catColor(t);
          const isFocus=id===focusId;
          return(
            <div key={id} style={{display:"flex",alignItems:"center",flexShrink:0}}>
              <div
                onClick={()=>onTap(id)}
                onContextMenu={e=>{e.preventDefault();onRemove(id);}}
                style={{
                  // DESIGN SPEC §2: 44pt height, 13pt font, 12pt padding
                  minHeight:44,display:"flex",alignItems:"center",
                  fontSize:13,fontWeight:isFocus?700:500,
                  fontFamily:"'DM Sans',sans-serif",
                  color:isFocus?col:"#444",
                  background:isFocus?col+"1e":"transparent",
                  padding:"0 12px",borderRadius:22,
                  border:isFocus?`1px solid ${col}44`:"none",
                  cursor:"pointer",whiteSpace:"nowrap",
                  transition:"all 0.18s",
                  WebkitTapHighlightColor:"transparent",
                  animation:"pillIn 0.22s cubic-bezier(0.34,1.4,0.64,1) both",
                }}
              >{t.name}</div>
              {i<path.length-1&&(
                <span style={{color:"#252525",fontSize:14,flexShrink:0,padding:"0 2px"}}>›</span>
              )}
            </div>
          );
        })}
      </div>
      <style>{`
        @keyframes pillIn{from{transform:scale(0.7);opacity:0}to{transform:scale(1);opacity:1}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DETAIL SHEET — design spec §6d: 3 snap points (35/58/88%), 44pt targets
// ─────────────────────────────────────────────────────────────────────────────
function DetailSheet({ tech, path, onClose, onAddToPath, onRemoveFromPath }) {
  const { store, rate } = useA();
  const saved  = store.techs?.[tech?.id];
  const [prof,   setProf]   = useState(saved?.proficiency||0);
  const [status, setStatus] = useState(saved?.status||"Not started");
  const [notes,  setNotes]  = useState(saved?.notes||"");
  const [tab,    setTab]    = useState("info");
  const col   = catColor(tech);
  const inPath = path.includes(tech?.id);

  useEffect(()=>{
    const s=store.techs?.[tech?.id];
    setProf(s?.proficiency||0);
    setStatus(s?.status||"Not started");
    setNotes(s?.notes||"");
    setTab("info");
  },[tech?.id]);

  if(!tech) return null;

  return (
    <div style={{
      position:"absolute",bottom:0,left:0,right:0,
      background:"#0f0f0f",
      borderRadius:"22px 22px 0 0",
      border:"1px solid #1e1e1e",
      // DESIGN SPEC §6d: medium snap ~58% of viewport
      maxHeight:"62vh",
      display:"flex",flexDirection:"column",
      boxShadow:"0 -16px 64px #000f",
      zIndex:200,
      animation:"sheetUp 0.32s cubic-bezier(0.32,0.72,0,1) both",
    }}>
      {/* Drag handle */}
      <div onClick={onClose} style={{padding:"12px 0 0",display:"flex",justifyContent:"center",cursor:"pointer"}}>
        <div style={{width:40,height:4,borderRadius:2,background:"#262626"}}/>
      </div>

      {/* Header — DESIGN SPEC §6d: above-the-fold content */}
      <div style={{padding:"8px 18px 12px",borderBottom:"1px solid #191919"}}>
        <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
          <div style={{flex:1}}>
            <div style={{fontSize:10,color:col,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.09em",marginBottom:3}}>{tech.category}</div>
            <div style={{
              fontFamily:"'Barlow Condensed',sans-serif",
              // DESIGN SPEC §8: 22pt detail sheet name
              fontSize:22,fontWeight:700,color:"#f5f5f5",lineHeight:1.1,
            }}>{tech.name}</div>
            {tech.aka?.length>0&&<div style={{fontSize:11,color:"#333",marginTop:3}}>aka {tech.aka.slice(0,2).join(", ")}</div>}
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:7,paddingTop:2}}>
            {/* DESIGN SPEC §2: 44pt minimum touch targets */}
            <button
              onClick={()=>{inPath?onRemoveFromPath(tech.id):onAddToPath(tech.id);haptic(8);}}
              style={{
                minHeight:44,padding:"0 16px",borderRadius:22,
                border:`1.5px solid ${col}`,
                background:inPath?col+"2a":"transparent",
                color:col,cursor:"pointer",fontWeight:700,fontSize:12,
                fontFamily:"'DM Sans',sans-serif",flexShrink:0,whiteSpace:"nowrap",
              }}
            >{inPath?"✓ In Flow":"+ Flow"}</button>
            <button
              onClick={onClose}
              style={{
                minHeight:44,padding:"0 14px",borderRadius:22,
                border:"1px solid #1e1e1e",background:"transparent",
                color:"#444",cursor:"pointer",fontSize:12,
                fontFamily:"'DM Sans',sans-serif",
              }}
            >Close</button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",flexShrink:0,borderBottom:"1px solid #191919"}}>
        {[["info","Details"],["train","Training"]].map(([t,l])=>(
          <button key={t} onClick={()=>setTab(t)} style={{
            flex:1,minHeight:44,fontSize:13,border:"none",background:"transparent",
            cursor:"pointer",fontFamily:"'DM Sans',sans-serif",
            color:tab===t?"#f0f0f0":"#3a3a3a",
            borderBottom:tab===t?`2px solid ${col}`:"2px solid transparent",
            fontWeight:tab===t?600:400,
          }}>{l}</button>
        ))}
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"14px 18px 20px",WebkitOverflowScrolling:"touch"}}>
        {tab==="info"&&(
          <div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:14}}>
              {[
                {l:tech.skill_level, c:SKILL_COL[tech.skill_level]},
                {l:tech.gi_nogi, c:"#2563eb"},
                {l:`Risk: ${tech.risk_level}`, c:{Low:"#22c55e",Medium:"#f59e0b",High:"#ef4444"}[tech.risk_level]},
              ].map((b,i)=>(
                <span key={i} style={{fontSize:12,padding:"4px 11px",borderRadius:20,background:b.c+"1e",color:b.c,fontWeight:600}}>{b.l}</span>
              ))}
            </div>
            {tech.notes&&<p style={{
              fontSize:14,color:"#666",lineHeight:1.7,marginBottom:14,
              borderLeft:`2px solid ${col}55`,paddingLeft:12,
            }}>{tech.notes}</p>}
            {tech.common_setups?.length>0&&(
              <div style={{marginBottom:14}}>
                <div style={{fontSize:10,fontWeight:700,color:"#22c55e",textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:8}}>Setups</div>
                {tech.common_setups.map((s,i)=>(
                  <div key={i} style={{fontSize:13,color:"#999",padding:"6px 0",borderBottom:"1px solid #181818",lineHeight:1.55}}>• {s}</div>
                ))}
              </div>
            )}
            {tech.primary_counters?.length>0&&(
              <div style={{marginBottom:14}}>
                <div style={{fontSize:10,fontWeight:700,color:"#e53e3e",textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:8}}>Counters</div>
                {tech.primary_counters.map((c,i)=>(
                  <div key={i} style={{fontSize:13,color:"#999",padding:"6px 0",borderBottom:"1px solid #181818",lineHeight:1.55}}>• {c}</div>
                ))}
              </div>
            )}
            {tech.notable_practitioners?.length>0&&(
              <div>
                <div style={{fontSize:10,fontWeight:700,color:"#d97706",textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:8}}>Known for</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {tech.notable_practitioners.map((p,i)=>(
                    <span key={i} style={{fontSize:12,padding:"4px 11px",background:"#181818",borderRadius:20,color:"#bbb",border:"1px solid #202020"}}>{p}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {tab==="train"&&(
          <div>
            <div style={{marginBottom:18}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:10}}>
                <span style={{fontSize:12,color:"#555"}}>Proficiency</span>
                <span style={{fontSize:32,fontWeight:800,color:profColor(prof),fontFamily:"'Barlow Condensed',sans-serif"}}>
                  {prof}<span style={{fontSize:13,color:"#2a2a2a"}}>/10</span>
                </span>
              </div>
              <input type="range" min={0} max={10} step={1} value={prof}
                onChange={e=>setProf(+e.target.value)}
                style={{width:"100%",accentColor:profColor(prof),cursor:"pointer"}}
              />
              <div style={{height:4,background:"#181818",borderRadius:2,marginTop:8,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${prof*10}%`,background:profColor(prof),borderRadius:2,transition:"width 0.2s,background 0.2s"}}/>
              </div>
            </div>
            {/* DESIGN SPEC §2: status buttons min 44pt height */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16}}>
              {["Not started","Learning","Drilling","Competition ready"].map(s=>(
                <button key={s} onClick={()=>setStatus(s)} style={{
                  minHeight:44,borderRadius:12,
                  border:`1px solid ${status===s?col:"#1e1e1e"}`,
                  background:status===s?col+"1e":"#0d0d0d",
                  color:status===s?col:"#3a3a3a",
                  cursor:"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif",
                }}>{s}</button>
              ))}
            </div>
            <textarea value={notes} onChange={e=>setNotes(e.target.value)}
              placeholder="Personal notes..."
              style={{
                width:"100%",boxSizing:"border-box",background:"#0a0a0a",
                border:"1px solid #1e1e1e",borderRadius:10,padding:12,
                color:"#bbb",fontSize:13,fontFamily:"'DM Sans',sans-serif",
                resize:"none",height:68,marginBottom:14,
              }}
            />
            <button onClick={()=>{rate(tech.id,prof,status,notes);haptic(12);onClose();}} style={{
              width:"100%",minHeight:44,borderRadius:12,border:"none",
              background:`linear-gradient(135deg,${col},${col}bb)`,
              color:"#fff",fontWeight:700,fontSize:15,cursor:"pointer",
              fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:"0.04em",
            }}>Save to Arsenal</button>
          </div>
        )}
      </div>
      <style>{`@keyframes sheetUp{from{transform:translateY(60%);opacity:0}to{transform:translateY(0);opacity:1}}`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LIBRARY SCREEN
// ─────────────────────────────────────────────────────────────────────────────
function Library({ onSelect, onBack }) {
  const [q,   setQ]   = useState("");
  const [cat, setCat] = useState("All");
  const filtered = useMemo(()=>DATA.filter(t=>{
    if(cat!=="All"&&t.category!==cat) return false;
    if(q&&!t.name.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  }),[q,cat]);
  return (
    <div style={{position:"absolute",inset:0,background:"#0a0a0a",zIndex:400,display:"flex",flexDirection:"column"}}>
      <div style={{padding:"14px 14px 0",background:"#0d0d0d",borderBottom:"1px solid #191919",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
          {/* DESIGN SPEC §2: 44pt back button */}
          <button onClick={onBack} style={{
            background:"#181818",border:"none",color:"#999",
            width:44,height:44,borderRadius:"50%",cursor:"pointer",fontSize:20,
            display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,
          }}>←</button>
          <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:20,fontWeight:700,color:"#f0f0f0"}}>Techniques</span>
          <span style={{marginLeft:"auto",fontSize:11,color:"#333"}}>{filtered.length}</span>
        </div>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search..."
          style={{
            width:"100%",boxSizing:"border-box",padding:"10px 14px",
            background:"#141414",border:"1px solid #1e1e1e",borderRadius:10,
            color:"#e0e0e0",fontSize:14,marginBottom:10,
          }}
        />
        <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:12,WebkitOverflowScrolling:"touch",scrollbarWidth:"none"}}>
          {["All",...Object.keys(CAT)].filter((v,i,a)=>a.indexOf(v)===i).map(c=>{
            const col=CAT[c]||"#22c55e"; const active=cat===c;
            return(
              <button key={c} onClick={()=>setCat(c)} style={{
                minHeight:36,padding:"0 13px",borderRadius:20,
                border:`1px solid ${active?col:"#1e1e1e"}`,
                background:active?col+"1e":"transparent",
                color:active?col:"#3a3a3a",cursor:"pointer",
                whiteSpace:"nowrap",flexShrink:0,fontFamily:"'DM Sans',sans-serif",fontSize:12,
              }}>{c==="All"?"All":c.split(" ")[0]}</button>
            );
          })}
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"8px 12px 34px",WebkitOverflowScrolling:"touch"}}>
        {filtered.map(t=>{
          const col=catColor(t);
          return(
            <div key={t.id}
              onClick={()=>{haptic(6);onSelect(t.id);onBack();}}
              style={{
                display:"flex",alignItems:"center",gap:10,padding:"12px 12px",
                marginBottom:5,borderRadius:12,background:"#111",border:"1px solid #181818",
                cursor:"pointer",WebkitTapHighlightColor:"transparent",minHeight:56,
              }}>
              <div style={{width:3,height:40,borderRadius:2,background:col,flexShrink:0}}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{
                  fontSize:15,fontWeight:600,color:"#e0e0e0",
                  fontFamily:"'Barlow Condensed',sans-serif",
                  whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",
                }}>{t.name}</div>
                <div style={{fontSize:11,color:"#444",marginTop:1}}>{t.subcategory} · {t.skill_level}</div>
              </div>
              <span style={{fontSize:14,color:"#222",flexShrink:0}}>›</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ARSENAL — design spec §6e: Skill Matrix (2D: proficiency × category)
// ─────────────────────────────────────────────────────────────────────────────
function Arsenal({ byId, onBack, onLoadFlow, onNavigate }) {
  const { store, delFlow } = useA();
  const [view, setView] = useState("matrix"); // "matrix" | "flows"
  const saved = Object.entries(store.techs||{}).filter(([,v])=>v.proficiency>0);

  // Build matrix data: group by category, sort by proficiency
  const byCat = {};
  saved.forEach(([id,info])=>{
    const t=byId[+id]; if(!t) return;
    if(!byCat[t.category]) byCat[t.category]=[];
    byCat[t.category].push({t,info});
  });

  const compReady = saved.filter(([,v])=>v.status==="Competition ready").length;
  const needsWork = saved.filter(([,v])=>v.proficiency>0&&v.proficiency<4).length;

  return (
    <div style={{position:"absolute",inset:0,background:"#0a0a0a",zIndex:400,display:"flex",flexDirection:"column"}}>
      <div style={{
        padding:"14px 16px 12px",background:"#0d0d0d",
        borderBottom:"1px solid #191919",flexShrink:0,
      }}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
          <button onClick={onBack} style={{background:"#181818",border:"none",color:"#999",width:44,height:44,borderRadius:"50%",cursor:"pointer",fontSize:20,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>←</button>
          <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:22,fontWeight:700,color:"#f0f0f0"}}>Arsenal</span>
        </div>
        {/* Summary bar — design spec §6e */}
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          {[
            {label:`${saved.length} saved`,color:"#444"},
            {label:`${compReady} comp-ready`,color:"#22c55e"},
            {label:needsWork>0?`${needsWork} to improve`:"",color:"#ef4444"},
          ].filter(x=>x.label).map((b,i)=>(
            <span key={i} style={{
              fontSize:11,padding:"4px 10px",borderRadius:20,
              background:b.color+"22",color:b.color,fontWeight:600,
              fontFamily:"'DM Sans',sans-serif",
            }}>{b.label}</span>
          ))}
        </div>
        <div style={{display:"flex",gap:6}}>
          {[["matrix","Skill Matrix"],["flows","Saved Flows"]].map(([v,l])=>(
            <button key={v} onClick={()=>setView(v)} style={{
              flex:1,minHeight:36,borderRadius:10,border:"none",
              background:view===v?"#1e1e1e":"transparent",
              color:view===v?"#f0f0f0":"#444",cursor:"pointer",
              fontSize:12,fontFamily:"'DM Sans',sans-serif",fontWeight:view===v?600:400,
            }}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"12px 16px 34px",WebkitOverflowScrolling:"touch"}}>
        {view==="matrix"&&(
          saved.length===0 ? (
            <div style={{textAlign:"center",padding:"48px 24px",color:"#2a2a2a",fontSize:14,fontFamily:"'DM Sans',sans-serif"}}>
              Rate techniques to build your Arsenal
            </div>
          ) : (
            Object.entries(byCat).map(([cat,items])=>{
              const col=CAT[cat]||"#888";
              return(
                <div key={cat} style={{marginBottom:24}}>
                  <div style={{
                    fontSize:10,fontWeight:700,color:col,textTransform:"uppercase",
                    letterSpacing:"0.08em",marginBottom:10,display:"flex",alignItems:"center",gap:6,
                  }}>
                    <div style={{width:5,height:5,borderRadius:"50%",background:col}}/>
                    {cat}
                  </div>
                  {/* Skill Matrix row: techniques sorted by proficiency */}
                  <div style={{
                    display:"flex",gap:0,
                    background:"#0d0d0d",borderRadius:10,overflow:"hidden",
                    border:"1px solid #181818",
                  }}>
                    {/* Proficiency axis labels */}
                    <div style={{width:20,background:"#0a0a0a",display:"flex",flexDirection:"column",justifyContent:"space-between",padding:"4px 0",flexShrink:0}}>
                      {[10,5,0].map(n=>(
                        <span key={n} style={{fontSize:7,color:"#2a2a2a",textAlign:"center",fontFamily:"'DM Sans',sans-serif"}}>{n}</span>
                      ))}
                    </div>
                    {/* Technique dots in a vertical bar chart */}
                    <div style={{flex:1,padding:"6px 10px",display:"flex",flexWrap:"wrap",gap:6,alignItems:"flex-end"}}>
                      {items.sort((a,b)=>b.info.proficiency-a.info.proficiency).map(({t,info})=>(
                        <div key={t.id}
                          onClick={()=>{onNavigate(t.id);onBack();}}
                          title={`${t.name}: ${info.proficiency}/10`}
                          style={{
                            display:"flex",flexDirection:"column",alignItems:"center",
                            cursor:"pointer",WebkitTapHighlightColor:"transparent",
                          }}
                        >
                          <div style={{
                            width:7,borderRadius:"4px 4px 0 0",
                            height: Math.max(6, info.proficiency*6),
                            background: info.proficiency>=8?col:info.proficiency>=4?col+"88":col+"44",
                            marginBottom:3,transition:"height 0.3s",
                          }}/>
                          <div style={{
                            fontSize:8,color:"#444",textAlign:"center",
                            maxWidth:40,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",
                            fontFamily:"'DM Sans',sans-serif",
                          }} title={t.name}>{t.name.split(" ")[0]}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )
        )}

        {view==="flows"&&(
          store.flows?.length===0 ? (
            <div style={{textAlign:"center",padding:"48px 24px",color:"#2a2a2a",fontSize:14,fontFamily:"'DM Sans',sans-serif"}}>
              Save a flow to see it here
            </div>
          ) : (
            (store.flows||[]).map(f=>{
              const p=f.path||[];
              return(
                <div key={f.id} style={{
                  background:"#111",borderRadius:14,padding:"14px 14px",
                  marginBottom:10,border:"1px solid #191919",
                }}>
                  <div style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:10}}>
                    <div style={{flex:1}}>
                      <div style={{fontSize:16,fontWeight:700,color:"#e0e0e0",fontFamily:"'Barlow Condensed',sans-serif"}}>{f.name}</div>
                      <div style={{fontSize:11,color:"#444",marginTop:1}}>{p.length} techniques · {new Date(f.createdAt).toLocaleDateString()}</div>
                    </div>
                    <button onClick={()=>{onLoadFlow(f);onBack();}} style={{
                      minHeight:36,padding:"0 14px",borderRadius:20,
                      border:"1px solid #22c55e",background:"transparent",
                      color:"#22c55e",cursor:"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif",flexShrink:0,
                    }}>Load</button>
                    <button onClick={()=>delFlow(f.id)} style={{
                      minHeight:36,padding:"0 12px",borderRadius:20,
                      border:"1px solid #1e1e1e",background:"transparent",
                      color:"#333",cursor:"pointer",fontSize:12,flexShrink:0,
                    }}>✕</button>
                  </div>
                  {/* Chain preview — colored dot per technique */}
                  <div style={{display:"flex",alignItems:"center",gap:0,overflowX:"auto",scrollbarWidth:"none"}}>
                    {p.map((id,i)=>{
                      const t=byId[id]; if(!t) return null;
                      const tc=catColor(t);
                      const prof=store.techs?.[id]?.proficiency||0;
                      return(
                        <div key={id} style={{display:"flex",alignItems:"center",flexShrink:0}}>
                          <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                            <div style={{
                              width:8,height:8,borderRadius:"50%",
                              background:prof>0?tc:tc+"44",
                              border:`1px solid ${tc}`,
                            }}/>
                            <span style={{
                              fontSize:9,color:tc,fontFamily:"'Barlow Condensed',sans-serif",
                              fontWeight:600,whiteSpace:"nowrap",maxWidth:60,
                              overflow:"hidden",textOverflow:"ellipsis",
                            }}>{t.name.split(" ")[0]}</span>
                          </div>
                          {i<p.length-1&&<span style={{color:"#222",fontSize:10,padding:"0 3px",marginBottom:10}}>›</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SAVE MODAL — design spec §4: ceremony moment, auto-name from starting position
// ─────────────────────────────────────────────────────────────────────────────
function SaveModal({ path, byId, onSave, onClose }) {
  const startTech = byId[path[0]];
  const [name, setName] = useState(startTech ? `${startTech.name} Playbook` : "My Playbook");
  return (
    <div style={{
      position:"fixed",inset:0,background:"#000b",
      display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:600,
    }} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{
        background:"#141414",borderRadius:"22px 22px 0 0",
        border:"1px solid #222",padding:"24px 20px",
        width:"100%",maxWidth:430,boxSizing:"border-box",
        // DESIGN SPEC §4: saving is a ceremony
        paddingBottom:`max(28px, env(safe-area-inset-bottom, 28px))`,
      }}>
        <div style={{
          fontFamily:"'Barlow Condensed',sans-serif",
          fontSize:24,fontWeight:700,color:"#f0f0f0",marginBottom:4,
        }}>Name your Playbook</div>
        <div style={{fontSize:13,color:"#444",marginBottom:16,fontFamily:"'DM Sans',sans-serif"}}>
          {path.length} technique{path.length!==1?"s":""}  ·  {path.map(id=>byId[id]?.name||"").filter(Boolean).slice(0,2).join(" → ")}
          {path.length>2?` → +${path.length-2} more`:""}
        </div>
        <input value={name} onChange={e=>setName(e.target.value)}
          autoFocus
          onKeyDown={e=>e.key==="Enter"&&name.trim()&&onSave(name.trim())}
          style={{
            width:"100%",boxSizing:"border-box",padding:"13px 14px",
            background:"#0d0d0d",border:"1px solid #222",borderRadius:12,
            color:"#f0f0f0",fontSize:16,marginBottom:14,fontFamily:"'Barlow Condensed',sans-serif",
          }}
        />
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>name.trim()&&onSave(name.trim())} style={{
            flex:1,minHeight:50,borderRadius:14,border:"none",
            background:"#22c55e",color:"#fff",fontWeight:700,fontSize:17,
            cursor:"pointer",fontFamily:"'Barlow Condensed',sans-serif",
            boxShadow:"0 4px 20px #22c55e44",
          }}>Save Playbook ✓</button>
          <button onClick={onClose} style={{
            minHeight:50,padding:"0 20px",borderRadius:14,
            border:"1px solid #222",background:"transparent",
            color:"#555",fontSize:14,cursor:"pointer",
          }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────────────────────
function App() {
  const adj  = useMemo(()=>buildGraph(),[]);
  const byId = useMemo(()=>{ const m={}; DATA.forEach(t=>m[t.id]=t); return m; },[]);
  const { store, saveFlow, setBelt } = useA();

  const [focusId,    setFocusId]    = useState(null);
  const [path,       setPath]       = useState([]);
  const [detailId,   setDetailId]   = useState(null);
  const [screen,     setScreen]     = useState("canvas");
  const [showSave,   setShowSave]   = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  // Onboarding state
  const [beltPicked, setBeltPicked] = useState(!!store.belt);
  const [posPicked,  setPosPicked]  = useState(!!store.belt);

  const detailTech = detailId ? byId[detailId] : null;
  const startTech  = focusId ? byId[focusId] : null;
  const flowTitle  = startTech ? `${startTech.name} System` : "Building...";

  function navigateTo(id) {
    setFocusId(id);
    setDetailId(null);
    setExpandedId(null);
    haptic(6);
  }
  function addToPath(id) {
    if(!path.includes(id)) { setPath(p=>[...p,id]); haptic(10); }
  }
  function removeFromPath(id) { setPath(p=>p.filter(x=>x!==id)); }
  function loadFlow(f) {
    const valid=(f.path||[]).filter(id=>byId[id]);
    setPath(valid); setFocusId(valid[0]||null);
    setDetailId(null); setExpandedId(null);
  }
  function clear() { setPath([]); setFocusId(null); setDetailId(null); setExpandedId(null); }

  function handleBeltSelect(belt) {
    setBeltPicked(true);
    setBelt(belt);
  }
  function handlePosSelect(id) {
    setPosPicked(true);
    navigateTo(id);
  }
  function skipToSearch() {
    setPosPicked(true);
    setScreen("library");
  }

  const hasContent = !!focusId || path.length>0;
  const canSave    = path.length >= 2;

  return (
    <div style={{
      width:"100%",height:"100dvh",background:"#0a0a0a",
      display:"flex",flexDirection:"column",overflow:"hidden",
      fontFamily:"'DM Sans',sans-serif",
      maxWidth:430,margin:"0 auto",position:"relative",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700&family=DM+Sans:wght@400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
        input,textarea,button{font-family:inherit;outline:none;}
        ::-webkit-scrollbar{display:none;}
        input[type=range]{-webkit-appearance:none;height:4px;border-radius:2px;background:#1e1e1e;}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:currentColor;cursor:pointer;box-shadow:0 2px 8px #0008;}
      `}</style>

      {/* ── ONBOARDING ── */}
      {!beltPicked && (
        <BeltSelector onSelect={handleBeltSelect}/>
      )}
      {beltPicked && !posPicked && (
        <StartingPositionPicker
          belt={store.belt}
          byId={byId}
          onSelect={handlePosSelect}
          onSkip={skipToSearch}
        />
      )}

      {/* ── TOP BAR ── */}
      <div style={{
        display:"flex",alignItems:"center",padding:"11px 14px",
        background:"#0d0d0d",borderBottom:"1px solid #161616",
        flexShrink:0,gap:10,zIndex:10,
        // DESIGN SPEC §2: 44pt safe area from top
      }}>
        <div style={{
          width:30,height:30,borderRadius:7,flexShrink:0,
          background:"linear-gradient(135deg,#22c55e,#16a34a)",
          display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:14,fontWeight:900,color:"#fff",fontFamily:"'Barlow Condensed',sans-serif",
        }}>T</div>
        <div style={{flex:1,minWidth:0}}>
          {/* Design spec §4: title reflects current flow name */}
          <div style={{
            fontSize:12,fontWeight:700,color:"#f0f0f0",
            fontFamily:"'Barlow Condensed',sans-serif",letterSpacing:"0.05em",
            lineHeight:1,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",
          }}>
            {focusId ? flowTitle : "TAPGUARD"}
          </div>
          <div style={{fontSize:8,color:"#2a2a2a",letterSpacing:"0.12em",lineHeight:1.4}}>
            {focusId ? `THE PLAYBOOK · ${path.length} MOVE${path.length!==1?"S":""}` : "THE PLAYBOOK"}
          </div>
        </div>
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          {canSave&&(
            <button onClick={()=>setShowSave(true)} style={{
              minHeight:36,padding:"0 13px",borderRadius:20,
              border:"1px solid #22c55e55",background:"#22c55e0f",
              color:"#22c55e",cursor:"pointer",fontWeight:700,fontSize:11,
            }}>Save ↗</button>
          )}
          <button onClick={()=>setScreen("arsenal")} style={{
            minHeight:36,padding:"0 13px",borderRadius:20,
            border:"1px solid #1e1e1e",background:"transparent",
            color:"#555",cursor:"pointer",fontSize:11,
          }}>Arsenal</button>
        </div>
      </div>

      {/* ── CANVAS ── */}
      <div style={{flex:1,position:"relative",overflow:"hidden"}}>
        {focusId ? (
          <DiamondCanvas
            focusId={focusId}
            path={path}
            adj={adj}
            byId={byId}
            store={store}
            onNavigate={navigateTo}
            onOpenDetail={id=>setDetailId(id)}
            expandedId={expandedId}
            setExpandedId={setExpandedId}
          />
        ) : posPicked ? (
          /* Empty state after onboarding */
          <div style={{
            position:"absolute",inset:0,display:"flex",flexDirection:"column",
            alignItems:"center",justifyContent:"center",gap:24,padding:"32px 28px",
          }}>
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:13,color:"#2a2a2a",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8,fontFamily:"'Barlow Condensed',sans-serif"}}>
                Choose a starting point
              </div>
              <div style={{fontSize:12,color:"#1e1e1e",fontFamily:"'DM Sans',sans-serif"}}>
                Tap a technique — explore connections — build your flow
              </div>
            </div>
          </div>
        ) : null}

        {/* ── BOTTOM ACTION BAR ── */}
        {/* DESIGN SPEC §2: 34pt safe area bottom clearance */}
        <div style={{
          position:"absolute",bottom:0,left:0,right:0,
          background:"linear-gradient(transparent,#0a0a0a 52%)",
          padding:"32px 14px 0",
          paddingBottom:`max(20px, env(safe-area-inset-bottom, 20px))`,
          display:"flex",gap:8,
          pointerEvents:"none",zIndex:20,
        }}>
          <button onClick={()=>setScreen("library")} style={{
            flex:1,minHeight:50,borderRadius:16,border:"none",
            background:"#22c55e",color:"#fff",fontWeight:700,fontSize:15,
            cursor:"pointer",fontFamily:"'Barlow Condensed',sans-serif",
            letterSpacing:"0.05em",pointerEvents:"all",
            boxShadow:"0 4px 20px #22c55e44",
          }}>＋ Technique</button>

          {focusId&&!path.includes(focusId)&&(
            <button onClick={()=>addToPath(focusId)} style={{
              minHeight:50,padding:"0 16px",borderRadius:16,
              border:`1.5px solid ${catColor(byId[focusId])}55`,
              background:`${catColor(byId[focusId])}0d`,
              color:catColor(byId[focusId]),
              fontSize:13,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",
              fontWeight:600,pointerEvents:"all",whiteSpace:"nowrap",
            }}>+ Path</button>
          )}
          {focusId&&path.includes(focusId)&&(
            <button onClick={()=>removeFromPath(focusId)} style={{
              minHeight:50,padding:"0 14px",borderRadius:16,
              border:"1px solid #1e1e1e",background:"transparent",
              color:"#3a3a3a",fontSize:13,cursor:"pointer",
              pointerEvents:"all",whiteSpace:"nowrap",
            }}>− Path</button>
          )}
          {hasContent&&(
            <button onClick={clear} style={{
              minHeight:50,padding:"0 15px",borderRadius:16,
              border:"1px solid #181818",background:"transparent",
              color:"#252525",fontSize:15,cursor:"pointer",pointerEvents:"all",
            }}>✕</button>
          )}
        </div>

        {/* ── DETAIL SHEET ── */}
        {detailTech&&(
          <DetailSheet
            tech={detailTech}
            path={path}
            onClose={()=>setDetailId(null)}
            onAddToPath={id=>{addToPath(id);}}
            onRemoveFromPath={removeFromPath}
          />
        )}
      </div>

      {/* ── PATH TRAIL — design spec §6c: BOTTOM, 44pt, above actions ── */}
      <PathTrail
        path={path}
        byId={byId}
        focusId={focusId}
        onTap={navigateTo}
        onRemove={removeFromPath}
      />

      {/* ── SCREENS ── */}
      {screen==="library"  && <Library onSelect={navigateTo} onBack={()=>setScreen("canvas")}/>}
      {screen==="arsenal"  && <Arsenal byId={byId} onBack={()=>setScreen("canvas")} onLoadFlow={loadFlow} onNavigate={navigateTo}/>}

      {/* ── SAVE MODAL ── */}
      {showSave&&(
        <SaveModal
          path={path}
          byId={byId}
          onSave={name=>{saveFlow(name,path);setShowSave(false);haptic(15);}}
          onClose={()=>setShowSave(false)}
        />
      )}
    </div>
  );
}

export default function BJJFlowBuilder() {
  return <Provider><App/></Provider>;
}
