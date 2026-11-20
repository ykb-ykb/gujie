-- CreateTable
CREATE TABLE "liu_pai" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "fuLiuPaiId" TEXT,
    "yanShengGuanXi" TEXT,
    "weiKaiChuang" BOOLEAN NOT NULL DEFAULT false,
    "feiLiuPai" BOOLEAN NOT NULL DEFAULT false,
    "kaiChuangZhe" TEXT,
    "daoZhu" TEXT,
    "disputed" BOOLEAN NOT NULL DEFAULT false,
    "disputeShuoMing" TEXT,

    CONSTRAINT "liu_pai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gu_chong" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "zhuanShu" INTEGER NOT NULL,
    "liuPaiId" TEXT NOT NULL,
    "leiXing" TEXT NOT NULL,
    "shiWu" TEXT NOT NULL,
    "miaoShu" TEXT,
    "shiXianGu" BOOLEAN NOT NULL,
    "weiYiXing" BOOLEAN NOT NULL,
    "yiDaShangXian" BOOLEAN NOT NULL,
    "heLianLuXian" JSONB,
    "lianGuFangFa" JSONB,

    CONSTRAINT "gu_chong_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chi_you_li_shi" (
    "id" TEXT NOT NULL,
    "guChongId" TEXT NOT NULL,
    "chiYouZheId" TEXT NOT NULL,
    "chiYouZheMingCheng" TEXT NOT NULL,
    "kaiShiZhangJie" TEXT NOT NULL,
    "jieShuZhangJie" TEXT,
    "chiYouLeiXing" TEXT NOT NULL,

    CONSTRAINT "chi_you_li_shi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sha_zhao" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "xiaoGuoFenLei" TEXT NOT NULL,
    "leiXingFenLei" TEXT NOT NULL,
    "liuPaiId" TEXT NOT NULL,
    "shiXianGuCanFang" BOOLEAN NOT NULL,
    "shiXianDaoShaZhao" BOOLEAN NOT NULL,
    "miaoShu" TEXT,

    CONSTRAINT "sha_zhao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sha_zhao_gu_chong" (
    "shaZhaoId" TEXT NOT NULL,
    "guChongId" TEXT NOT NULL,

    CONSTRAINT "sha_zhao_gu_chong_pkey" PRIMARY KEY ("shaZhaoId","guChongId")
);

-- CreateTable
CREATE TABLE "xian_gu_wu" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "zhuanShu" INTEGER NOT NULL,
    "heXinXianGuId" TEXT NOT NULL,
    "liuPaiId" TEXT NOT NULL,
    "fuDaiShaZhao" TEXT[],
    "suoYouZhe" TEXT NOT NULL,
    "weiZhi" TEXT NOT NULL,
    "miaoShu" TEXT,

    CONSTRAINT "xian_gu_wu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wu_yu" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "jieBiMingCheng" TEXT NOT NULL,
    "jieBiTeXing" TEXT NOT NULL,
    "miaoShu" TEXT,

    CONSTRAINT "wu_yu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "zun_zhe" (
    "id" TEXT NOT NULL,
    "mingHao" TEXT NOT NULL,
    "leiXing" TEXT NOT NULL,
    "zhuXiuLiuPaiId" TEXT NOT NULL,
    "jiuZhuanXianGu" TEXT[],
    "kaiChuangLiuPai" TEXT[],
    "shouMing" INTEGER NOT NULL,
    "shiDai" TEXT NOT NULL,
    "zhuYaoShiJi" TEXT[],
    "yiLiu" TEXT[],
    "miaoShu" TEXT,

    CONSTRAINT "zun_zhe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shi_li" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "leiXing" TEXT NOT NULL,
    "chuangJianZhe" TEXT,
    "chuangJianShiJian" TEXT,
    "suoZaiQuYu" TEXT NOT NULL,
    "heXinChengYuan" TEXT[],
    "heXinGuChong" TEXT[],
    "heXinXianGuWu" TEXT[],
    "jiaRuTiaoJian" TEXT,
    "jiaRuLiuCheng" TEXT,
    "miaoShu" TEXT,
    "feiZhengShi" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "shi_li_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tian_dao_chi_ling" (
    "id" TEXT NOT NULL,
    "daiHao" TEXT NOT NULL,
    "fengXianDengJi" TEXT NOT NULL,
    "biaoTi" TEXT NOT NULL,
    "weiTuoRen" TEXT NOT NULL,
    "weiTuoShiLi" TEXT NOT NULL,
    "muBiaoQuYu" TEXT NOT NULL,
    "baoChou" TEXT NOT NULL,
    "qingBaoTiShi" TEXT NOT NULL,
    "tuiJianJingJie" TEXT NOT NULL,
    "zhuangTai" TEXT NOT NULL,
    "jieZhiShiJian" TEXT NOT NULL,

    CONSTRAINT "tian_dao_chi_ling_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bao_huang_tian_shang_pin" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "leiXing" TEXT NOT NULL,
    "dangQianZuiGaoChuJia" DOUBLE PRECISION NOT NULL,
    "huoBiLeiXing" TEXT NOT NULL,
    "chuJiaZheDaiHao" TEXT NOT NULL,
    "daoJiShi" INTEGER NOT NULL,
    "miaoShu" TEXT,

    CONSTRAINT "bao_huang_tian_shang_pin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "xiu_shi" (
    "id" TEXT NOT NULL,
    "xianJiBianHao" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "chuShen" TEXT NOT NULL,
    "suoShuShiLi" TEXT NOT NULL,
    "zhuanShu" INTEGER NOT NULL,
    "xiaoJingJie" TEXT NOT NULL,
    "ziZhi" TEXT NOT NULL,
    "shiJueTi" TEXT NOT NULL,
    "zhuXiuLiuPaiId" TEXT NOT NULL,
    "fuXiuLiuPai" TEXT[],
    "xianYuanShi" INTEGER NOT NULL DEFAULT 0,
    "yuanShi" INTEGER NOT NULL DEFAULT 0,
    "shouYuanShengYu" INTEGER NOT NULL,
    "dangQianWeiZhi" TEXT NOT NULL,
    "zhuangTai" TEXT NOT NULL,
    "shengWangZhi" INTEGER NOT NULL DEFAULT 0,
    "zaiJieDaoJiShi" INTEGER,
    "xianQiaoLeiXing" TEXT,
    "fuDiDengJi" TEXT,
    "daoHen" JSONB,
    "chouHenDuiXiang" JSONB,
    "zaiBanChiLing" TEXT[],
    "chuShengQuYu" TEXT,
    "chuShengQueRen" BOOLEAN NOT NULL DEFAULT false,
    "renZhiZhuangTai" TEXT,
    "kongQiaoYaLi" INTEGER NOT NULL DEFAULT 0,
    "gongXunZhi" INTEGER NOT NULL DEFAULT 0,
    "daoZhuLiuPai" TEXT,
    "yiPoJieChuanCheng" TEXT[],
    "xiangHuoYuanLi" INTEGER NOT NULL DEFAULT 0,
    "xiangHuoChengHao" TEXT NOT NULL DEFAULT '无',
    "leiJiGongFengJinE" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "xiu_shi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chu_sheng_qu_yu" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "leiXing" TEXT NOT NULL,
    "jieBiMingCheng" TEXT NOT NULL,
    "zhuSeDiao" TEXT NOT NULL,
    "fuSe" TEXT NOT NULL,
    "diXingTeZheng" TEXT NOT NULL,
    "daoHenQingXiang" TEXT NOT NULL,
    "shiLiGeJu" TEXT NOT NULL,
    "chuShiZiYuan" TEXT[],
    "renZhiZhuangTai" TEXT NOT NULL,
    "kaiQiaoDiDian" TEXT NOT NULL,
    "kaiQiaoYiShi" TEXT NOT NULL,
    "teSeWeiXian" TEXT NOT NULL,
    "keXinHaoXuanZe" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "chu_sheng_qu_yu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tian_di_mi_jing" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "liuPai" TEXT NOT NULL,
    "leiXing" TEXT NOT NULL,
    "gongNeng" TEXT NOT NULL,
    "shiFouBeiZhanJu" BOOLEAN NOT NULL DEFAULT false,
    "zhanJuZhe" TEXT,
    "weiZhi" TEXT,

    CONSTRAINT "tian_di_mi_jing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fu_di" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "dengJi" TEXT NOT NULL,
    "suoShuGuXian" TEXT NOT NULL,
    "yuanZhuYunLuo" BOOLEAN NOT NULL DEFAULT false,
    "shiJianLiuSuBi" TEXT NOT NULL,
    "mianJi" INTEGER NOT NULL,
    "teChanZiYuan" TEXT[],
    "shiFouKaiFang" BOOLEAN NOT NULL DEFAULT true,
    "kaiFangTiaoJian" TEXT,
    "shiFouBeiTunBing" BOOLEAN NOT NULL DEFAULT false,
    "tunBingZhe" TEXT,
    "suoZaiQuYu" TEXT NOT NULL,

    CONSTRAINT "fu_di_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "li_liang_chuan_cheng" (
    "id" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "sheLiZhe" TEXT NOT NULL,
    "sheLiZheJingJie" TEXT NOT NULL,
    "sheLiZheZhenYing" TEXT NOT NULL,
    "leiXing" TEXT NOT NULL,
    "kaoYanGuanQia" JSONB NOT NULL,
    "zuiZhongJiangLi" TEXT NOT NULL,
    "weiZhi" TEXT NOT NULL,
    "shiFouBeiPoJie" BOOLEAN NOT NULL DEFAULT false,
    "poJieZhe" TEXT,
    "laiYuan" TEXT NOT NULL,

    CONSTRAINT "li_liang_chuan_cheng_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fa_bu_ren_wu" (
    "id" TEXT NOT NULL,
    "faBuZheId" TEXT NOT NULL,
    "biaoTi" TEXT NOT NULL,
    "miaoShu" TEXT NOT NULL,
    "muBiaoQuYu" TEXT NOT NULL,
    "fengXianDengJi" TEXT NOT NULL,
    "baoChou" TEXT NOT NULL,
    "baoChouTuoGuan" BOOLEAN NOT NULL DEFAULT true,
    "youXiaoQi" TEXT NOT NULL,
    "xianDingShiLi" TEXT,
    "xianDingJingJie" TEXT,
    "zhuangTai" TEXT NOT NULL,
    "jieQuZhe" TEXT[],
    "niMing" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fa_bu_ren_wu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tian_ting_gong_xun" (
    "id" TEXT NOT NULL,
    "xiuShiId" TEXT NOT NULL,
    "gongXunZhi" INTEGER NOT NULL DEFAULT 0,
    "dengJi" TEXT NOT NULL DEFAULT '新晋',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tian_ting_gong_xun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dao_zhu" (
    "id" TEXT NOT NULL,
    "liuPaiId" TEXT NOT NULL,
    "daoZhuId" TEXT NOT NULL,
    "kaiChuangShiJian" TEXT,
    "shiFouZaiRen" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "dao_zhu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "xiang_huo_gong_feng" (
    "id" TEXT NOT NULL,
    "xianJiBianHao" TEXT NOT NULL,
    "jinE" INTEGER NOT NULL,
    "yuanLi" INTEGER NOT NULL,
    "chengHao" TEXT NOT NULL,
    "fuYan" TEXT,
    "niMing" BOOLEAN NOT NULL DEFAULT false,
    "dingDanHao" TEXT,
    "shiJian" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "xiang_huo_gong_feng_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "real_world_payment" (
    "id" TEXT NOT NULL,
    "dingDanHao" TEXT NOT NULL,
    "xianJiBianHao" TEXT NOT NULL,
    "jinE" INTEGER NOT NULL,
    "shouXuFei" DOUBLE PRECISION NOT NULL,
    "shiJiDaoZhang" DOUBLE PRECISION NOT NULL,
    "zhuangTai" TEXT NOT NULL DEFAULT '待支付',
    "chuangJianShiJian" TEXT NOT NULL,
    "zhiFuShiJian" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "real_world_payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "xiang_huo_dang_wei" (
    "id" TEXT NOT NULL,
    "dangWeiId" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL,
    "jinE" INTEGER NOT NULL,
    "yuanLi" INTEGER NOT NULL,
    "chengHao" TEXT NOT NULL,
    "xuHao" INTEGER NOT NULL,

    CONSTRAINT "xiang_huo_dang_wei_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tian_yi_gong_gao" (
    "id" TEXT NOT NULL,
    "tianYiId" TEXT NOT NULL,
    "tianYiGongGao" TEXT NOT NULL,
    "faBuShiJian" TEXT NOT NULL,
    "yiFaBu" BOOLEAN NOT NULL DEFAULT false,
    "yiErCiQueRen" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tian_yi_gong_gao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tian_yi" (
    "id" TEXT NOT NULL,
    "tianYiId" TEXT NOT NULL,
    "mingCheng" TEXT NOT NULL DEFAULT '天意',
    "zhangHaoLeiXing" TEXT NOT NULL DEFAULT 'TIAN_YI',
    "tianYiQuanXian" TEXT[],
    "zhiDu" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tian_yi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "yong_hu" (
    "id" TEXT NOT NULL,
    "daoHao" TEXT NOT NULL,
    "miYaoHash" TEXT NOT NULL,
    "cunDang" JSONB NOT NULL,
    "gongXun" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "yong_hu_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "gu_chong_liuPaiId_idx" ON "gu_chong"("liuPaiId");

-- CreateIndex
CREATE INDEX "gu_chong_zhuanShu_idx" ON "gu_chong"("zhuanShu");

-- CreateIndex
CREATE INDEX "gu_chong_shiXianGu_weiYiXing_idx" ON "gu_chong"("shiXianGu", "weiYiXing");

-- CreateIndex
CREATE INDEX "chi_you_li_shi_guChongId_jieShuZhangJie_idx" ON "chi_you_li_shi"("guChongId", "jieShuZhangJie");

-- CreateIndex
CREATE INDEX "chi_you_li_shi_chiYouZheId_idx" ON "chi_you_li_shi"("chiYouZheId");

-- CreateIndex
CREATE INDEX "sha_zhao_liuPaiId_idx" ON "sha_zhao"("liuPaiId");

-- CreateIndex
CREATE INDEX "sha_zhao_leiXingFenLei_idx" ON "sha_zhao"("leiXingFenLei");

-- CreateIndex
CREATE INDEX "xian_gu_wu_liuPaiId_idx" ON "xian_gu_wu"("liuPaiId");

-- CreateIndex
CREATE INDEX "xian_gu_wu_zhuanShu_idx" ON "xian_gu_wu"("zhuanShu");

-- CreateIndex
CREATE INDEX "zun_zhe_zhuXiuLiuPaiId_idx" ON "zun_zhe"("zhuXiuLiuPaiId");

-- CreateIndex
CREATE INDEX "shi_li_leiXing_idx" ON "shi_li"("leiXing");

-- CreateIndex
CREATE INDEX "shi_li_suoZaiQuYu_idx" ON "shi_li"("suoZaiQuYu");

-- CreateIndex
CREATE INDEX "tian_dao_chi_ling_zhuangTai_idx" ON "tian_dao_chi_ling"("zhuangTai");

-- CreateIndex
CREATE INDEX "tian_dao_chi_ling_fengXianDengJi_idx" ON "tian_dao_chi_ling"("fengXianDengJi");

-- CreateIndex
CREATE INDEX "tian_dao_chi_ling_muBiaoQuYu_idx" ON "tian_dao_chi_ling"("muBiaoQuYu");

-- CreateIndex
CREATE INDEX "bao_huang_tian_shang_pin_leiXing_idx" ON "bao_huang_tian_shang_pin"("leiXing");

-- CreateIndex
CREATE INDEX "bao_huang_tian_shang_pin_daoJiShi_idx" ON "bao_huang_tian_shang_pin"("daoJiShi");

-- CreateIndex
CREATE UNIQUE INDEX "xiu_shi_xianJiBianHao_key" ON "xiu_shi"("xianJiBianHao");

-- CreateIndex
CREATE INDEX "xiu_shi_zhuXiuLiuPaiId_idx" ON "xiu_shi"("zhuXiuLiuPaiId");

-- CreateIndex
CREATE INDEX "xiu_shi_zhuanShu_idx" ON "xiu_shi"("zhuanShu");

-- CreateIndex
CREATE INDEX "xiu_shi_zhuangTai_idx" ON "xiu_shi"("zhuangTai");

-- CreateIndex
CREATE INDEX "xiu_shi_dangQianWeiZhi_idx" ON "xiu_shi"("dangQianWeiZhi");

-- CreateIndex
CREATE UNIQUE INDEX "chu_sheng_qu_yu_mingCheng_key" ON "chu_sheng_qu_yu"("mingCheng");

-- CreateIndex
CREATE UNIQUE INDEX "tian_di_mi_jing_mingCheng_key" ON "tian_di_mi_jing"("mingCheng");

-- CreateIndex
CREATE INDEX "fu_di_suoZaiQuYu_idx" ON "fu_di"("suoZaiQuYu");

-- CreateIndex
CREATE INDEX "fu_di_dengJi_idx" ON "fu_di"("dengJi");

-- CreateIndex
CREATE INDEX "li_liang_chuan_cheng_leiXing_idx" ON "li_liang_chuan_cheng"("leiXing");

-- CreateIndex
CREATE INDEX "li_liang_chuan_cheng_shiFouBeiPoJie_idx" ON "li_liang_chuan_cheng"("shiFouBeiPoJie");

-- CreateIndex
CREATE INDEX "fa_bu_ren_wu_faBuZheId_idx" ON "fa_bu_ren_wu"("faBuZheId");

-- CreateIndex
CREATE INDEX "fa_bu_ren_wu_zhuangTai_idx" ON "fa_bu_ren_wu"("zhuangTai");

-- CreateIndex
CREATE INDEX "fa_bu_ren_wu_muBiaoQuYu_idx" ON "fa_bu_ren_wu"("muBiaoQuYu");

-- CreateIndex
CREATE UNIQUE INDEX "tian_ting_gong_xun_xiuShiId_key" ON "tian_ting_gong_xun"("xiuShiId");

-- CreateIndex
CREATE INDEX "tian_ting_gong_xun_gongXunZhi_idx" ON "tian_ting_gong_xun"("gongXunZhi");

-- CreateIndex
CREATE UNIQUE INDEX "dao_zhu_liuPaiId_key" ON "dao_zhu"("liuPaiId");

-- CreateIndex
CREATE INDEX "dao_zhu_daoZhuId_idx" ON "dao_zhu"("daoZhuId");

-- CreateIndex
CREATE UNIQUE INDEX "xiang_huo_gong_feng_dingDanHao_key" ON "xiang_huo_gong_feng"("dingDanHao");

-- CreateIndex
CREATE INDEX "xiang_huo_gong_feng_xianJiBianHao_idx" ON "xiang_huo_gong_feng"("xianJiBianHao");

-- CreateIndex
CREATE INDEX "xiang_huo_gong_feng_niMing_idx" ON "xiang_huo_gong_feng"("niMing");

-- CreateIndex
CREATE INDEX "xiang_huo_gong_feng_shiJian_idx" ON "xiang_huo_gong_feng"("shiJian");

-- CreateIndex
CREATE UNIQUE INDEX "real_world_payment_dingDanHao_key" ON "real_world_payment"("dingDanHao");

-- CreateIndex
CREATE INDEX "real_world_payment_xianJiBianHao_idx" ON "real_world_payment"("xianJiBianHao");

-- CreateIndex
CREATE INDEX "real_world_payment_zhuangTai_idx" ON "real_world_payment"("zhuangTai");

-- CreateIndex
CREATE UNIQUE INDEX "xiang_huo_dang_wei_dangWeiId_key" ON "xiang_huo_dang_wei"("dangWeiId");

-- CreateIndex
CREATE INDEX "tian_yi_gong_gao_tianYiId_idx" ON "tian_yi_gong_gao"("tianYiId");

-- CreateIndex
CREATE INDEX "tian_yi_gong_gao_yiFaBu_idx" ON "tian_yi_gong_gao"("yiFaBu");

-- CreateIndex
CREATE UNIQUE INDEX "tian_yi_tianYiId_key" ON "tian_yi"("tianYiId");

-- CreateIndex
CREATE INDEX "tian_yi_tianYiId_idx" ON "tian_yi"("tianYiId");

-- CreateIndex
CREATE UNIQUE INDEX "yong_hu_daoHao_key" ON "yong_hu"("daoHao");

-- AddForeignKey
ALTER TABLE "liu_pai" ADD CONSTRAINT "liu_pai_fuLiuPaiId_fkey" FOREIGN KEY ("fuLiuPaiId") REFERENCES "liu_pai"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gu_chong" ADD CONSTRAINT "gu_chong_liuPaiId_fkey" FOREIGN KEY ("liuPaiId") REFERENCES "liu_pai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chi_you_li_shi" ADD CONSTRAINT "chi_you_li_shi_guChongId_fkey" FOREIGN KEY ("guChongId") REFERENCES "gu_chong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sha_zhao" ADD CONSTRAINT "sha_zhao_liuPaiId_fkey" FOREIGN KEY ("liuPaiId") REFERENCES "liu_pai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sha_zhao_gu_chong" ADD CONSTRAINT "sha_zhao_gu_chong_shaZhaoId_fkey" FOREIGN KEY ("shaZhaoId") REFERENCES "sha_zhao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sha_zhao_gu_chong" ADD CONSTRAINT "sha_zhao_gu_chong_guChongId_fkey" FOREIGN KEY ("guChongId") REFERENCES "gu_chong"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "xian_gu_wu" ADD CONSTRAINT "xian_gu_wu_heXinXianGuId_fkey" FOREIGN KEY ("heXinXianGuId") REFERENCES "gu_chong"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "xian_gu_wu" ADD CONSTRAINT "xian_gu_wu_liuPaiId_fkey" FOREIGN KEY ("liuPaiId") REFERENCES "liu_pai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "zun_zhe" ADD CONSTRAINT "zun_zhe_zhuXiuLiuPaiId_fkey" FOREIGN KEY ("zhuXiuLiuPaiId") REFERENCES "liu_pai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "xiu_shi" ADD CONSTRAINT "xiu_shi_zhuXiuLiuPaiId_fkey" FOREIGN KEY ("zhuXiuLiuPaiId") REFERENCES "liu_pai"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
