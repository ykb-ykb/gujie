/**
 * 蛊材/仙材物品系统类型定义
 * 严格遵循《蛊真人》原著设定
 *
 * 凡材（1-5转）：凡境修士炼制凡蛊、喂养凡蛊所用的材料
 * 仙材（6-9转）：蛊仙炼制仙蛊、炼制杀招、炼制仙材所用的珍稀材料
 */

/** 材料类型：凡材 / 仙材 */
export type CaiLiaoLeiXing = "凡材" | "仙材";

/** 材料用途：喂养 / 炼蛊 / 炼制杀招 / 炼制仙材 / 其他 */
export type CaiLiaoYongTu = "喂养" | "炼蛊" | "炼制杀招" | "炼制仙材" | "其他";

/**
 * 材料实体接口
 * 凡材与仙材统一用此接口表示，通过 type 字段区分
 */
export interface CaiLiao {
  /** 材料唯一ID */
  id: string;
  /** 材料名称 */
  name: string;
  /** 材料类型：凡材 / 仙材 */
  type: CaiLiaoLeiXing;
  /** 转数：1-5转为凡材，6-9转为仙材 */
  rank: number;
  /** 材料描述 */
  description: string;
  /** 材料用途列表 */
  usage: CaiLiaoYongTu[];
  /** 喂养对应蛊虫的ID（仅喂养类材料填写） */
  guChongId?: string;
}

/**
 * 背包中的材料条目（带数量）
 * 同一材料ID在背包中只占一条记录，通过 shuLiang 累加数量
 */
export interface BeiBaoCaiLiao extends CaiLiao {
  /** 当前持有数量 */
  shuLiang: number;
}
