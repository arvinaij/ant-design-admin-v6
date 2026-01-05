import { LinkOutlined } from '@ant-design/icons';
import type { Settings as LayoutSettings } from '@ant-design/pro-components';
import { SettingDrawer } from '@ant-design/pro-components';
import type { RequestConfig, RunTimeLayoutConfig } from '@umijs/max';
import { history, Link } from '@umijs/max';
import React from 'react';
import {
  AvatarDropdown,
  AvatarName,
  Footer,
  Question,
  SelectLang,
  TagsView,
  TopHeader,
} from '@/components';
import { currentUser as queryCurrentUser } from '@/services/ant-design-pro/api';
import defaultSettings from '../config/defaultSettings';
import { errorConfig } from './requestErrorConfig';
import './global.less';

const isDev =
  process.env.NODE_ENV === 'development' || process.env.CI;
const loginPath = '/user/login';



/**
 * @see https://umijs.org/docs/api/runtime-config#getinitialstate
 * */
export async function getInitialState(): Promise<{
  settings?: Partial<LayoutSettings>;
  currentUser?: API.CurrentUser;
  loading?: boolean;
  collapsed?: boolean;
  fetchUserInfo?: () => Promise<API.CurrentUser | undefined>;
}> {
  const fetchUserInfo = async () => {
    try {
      const msg = await queryCurrentUser({
        skipErrorHandler: true,
      });
      return msg.data;
    } catch (_error) {
      history.push(loginPath);
    }
    return undefined;
  };
  // 如果不是登录页面，执行
  const { location } = history;
  if (
    ![loginPath, '/user/register', '/user/register-result'].includes(
      location.pathname,
    )
  ) {
    const currentUser = await fetchUserInfo();
    return {
      fetchUserInfo,
      currentUser,
      collapsed: false,
      settings: defaultSettings as Partial<LayoutSettings>,
    };
  }
  return {
    fetchUserInfo,
    collapsed: false,
    settings: defaultSettings as Partial<LayoutSettings>,
  };
}

// ProLayout 支持的api https://procomponents.ant.design/components/layout
export const layout: RunTimeLayoutConfig = ({
  initialState,
  setInitialState,
}) => {
  const settings = (initialState?.settings || defaultSettings) as typeof defaultSettings;
  const currentLayout = settings.layout || 'side';
  // 只有 side 布局使用自定义 Header
  const isSideLayout = currentLayout === 'side';
  // 检查 header 是否应该显示（settings.headerRender 默认为 undefined，表示显示）
  const showHeader = settings.headerRender !== false;
  // 检查 footer 是否应该显示
  const showFooter = settings.footerRender !== false;
  // 检查 menu 是否应该显示
  const showMenu = settings.menuRender !== false;
  // 检查 menu header (logo) 是否应该显示
  const showMenuHeader = settings.menuHeaderRender !== false;

  return {
    // ============ 基础布局配置 ============
    layout: currentLayout,
    navTheme: settings.navTheme || 'realDark',
    colorPrimary: settings.colorPrimary,
    fixedHeader: isSideLayout ? false : (settings.fixedHeader ?? true),
    fixSiderbar: settings.fixSiderbar ?? true,
    siderWidth: settings.siderWidth || 208,
    title: settings.title,
    logo: settings.logo,
    contentWidth: settings.contentWidth || 'Fluid',
    // SideMenu Type: 'sub' (Classic) 或 'group' (Grouping)
    siderMenuType: settings.siderMenuType || 'sub',

    // ============ Menu 配置 ============
    // 根据设置控制菜单显示
    menuRender: showMenu ? undefined : false,
    // 根据设置控制菜单头部（Logo）显示
    menuHeaderRender: showMenuHeader ? undefined : false,

    // ============ Header 配置 ============
    // side 布局：禁用默认 header，使用自定义 TopHeader（除非 headerRender 设置为 false）
    // top/mix 布局：保留默认 header
    headerRender: isSideLayout ? false : (showHeader ? undefined : false),
    rightContentRender: isSideLayout ? false : undefined,

    // top/mix 布局的 header 右侧操作区
    ...(isSideLayout
      ? {}
      : {
          actionsRender: () => [
            <Question key="doc" />,
            <SelectLang key="SelectLang" />,
          ],
          avatarProps: {
            src: initialState?.currentUser?.avatar,
            title: <AvatarName />,
            render: (_: any, avatarChildren: any) => {
              return <AvatarDropdown>{avatarChildren}</AvatarDropdown>;
            },
          },
        }),

    // ============ 折叠按钮配置 ============
    // 使用受控模式管理折叠状态
    collapsed: initialState?.collapsed,
    onCollapse: (collapsed: boolean) => {
      setInitialState((prev) => ({ ...prev, collapsed }));
    },
    // side 布局隐藏默认折叠按钮，使用自定义 Header 中的按钮
    collapsedButtonRender: isSideLayout ? false : undefined,

    // ============ 水印 ============
    waterMarkProps: {
      content: initialState?.currentUser?.name,
    },

    // ============ 页脚 ============
    footerRender: showFooter ? () => <Footer /> : false,

    // ============ 页面切换时的处理 ============
    onPageChange: () => {
      const { location } = history;
      if (!initialState?.currentUser && location.pathname !== loginPath) {
        history.push(loginPath);
      }
    },

    // ============ 开发环境下的链接 ============
    links: isDev
      ? [
          <Link key="openapi" to="/umi/plugin/openapi" target="_blank">
            <LinkOutlined />
            <span>OpenAPI 文档</span>
          </Link>,
        ]
      : [],

    // ============ 内容区域渲染 ============
    childrenRender: (children) => {
      return (
        <>
          {/* 自定义顶部 Header - 只在 side 布局、header 开启且 menu 开启时显示 */}
          {isSideLayout && showHeader && showMenu && <TopHeader initialState={initialState} />}
          {/* 多标签页 - 默认开启 */}
          {settings?.multiTabs !== false && <TagsView />}
          {children}
          {isDev && (
            <SettingDrawer
              disableUrlParams
              enableDarkTheme
              settings={initialState?.settings}
              onSettingChange={(newSettings) => {
                setInitialState((preInitialState) => ({
                  ...preInitialState,
                  settings: newSettings,
                }));
              }}
            />
          )}
        </>
      );
    },

    // ============ Token 样式配置 ============
    token: settings.token,
  };
};

/**
 * @name request 配置，可以配置错误处理
 * 它基于 axios 和 ahooks 的 useRequest 提供了一套统一的网络请求和错误处理方案。
 * @doc https://umijs.org/docs/max/request#配置
 */
export const request: RequestConfig = {
  baseURL: 'https://proapi.azurewebsites.net',
  ...errorConfig,
};
