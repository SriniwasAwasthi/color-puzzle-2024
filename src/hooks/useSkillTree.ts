import { useState, useEffect, useCallback, useMemo } from "react";
import {
  DEFAULT_SKILLS,
  SKILL_NODES,
  SkillLevels,
  SkillNodeId,
  getSkillModifiers,
} from "../game/skillTree";

const STORAGE_KEY = "puzzle2024-skill-tree-v1";

function load(): SkillLevels {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_SKILLS, ...JSON.parse(raw) };
    }
  } catch {}
  return DEFAULT_SKILLS;
}

export function useSkillTree(coins: number, spendCoins: (amt: number) => boolean) {
  const [levels, setLevels] = useState<SkillLevels>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(levels));
    } catch {}
  }, [levels]);

  const upgradeSkill = useCallback(
    (id: SkillNodeId): boolean => {
      const def = SKILL_NODES.find((n) => n.id === id);
      if (!def) return false;
      const currentLv = levels[id] || 0;
      if (currentLv >= def.maxLevel) return false;
      const cost = def.costs[currentLv];
      if (coins < cost) return false;
      if (!spendCoins(cost)) return false;
      setLevels((prev) => ({ ...prev, [id]: currentLv + 1 }));
      return true;
    },
    [levels, coins, spendCoins]
  );

  const modifiers = useMemo(() => getSkillModifiers(levels), [levels]);
  const totalSkillLevels = useMemo(
    () => Object.values(levels).reduce((a, b) => a + b, 0),
    [levels]
  );

  return {
    skillNodes: SKILL_NODES,
    skillLevels: levels,
    modifiers,
    totalSkillLevels,
    upgradeSkill,
  };
}
