import type { ProLayoutProps } from '@ant-design/pro-components';

/**
 * @name 项目配置
 */
const Settings: ProLayoutProps & {
  pwa?: boolean;
  logo?: string;
  /** 是否显示多标签页 */
  multiTabs?: boolean;
} = {
  // 侧边栏深色主题
  navTheme: 'light',
  // 拂晓蓝
  colorPrimary: '#1890ff',
  // 侧边栏布局 (side: 左侧菜单, mix: 混合布局, top: 顶部导航)
  layout: 'side',
  contentWidth: 'Fluid',
  // 固定顶部栏
  fixedHeader: true,
  // 固定侧边栏
  fixSiderbar: true,
  colorWeak: false,
  title: 'Ant Design Pro',
  pwa: true,
  logo: 'https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg',
  iconfontUrl: '',
  /** 是否显示多标签页，默认开启 */
  multiTabs: true,
  // 侧边栏宽度
  siderWidth: 208,
  token: {
    // 参见ts声明，demo 见文档，通过token 修改样式
    //https://procomponents.ant.design/components/layout#%E9%80%9A%E8%BF%87-token-%E4%BF%AE%E6%94%B9%E6%A0%B7%E5%BC%8F
  },
};

export default Settings;
