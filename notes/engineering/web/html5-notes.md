---
slug: html5-notes
title: Web 开发（一）：HTML5
titleEn: "Web Development I: HTML5"
date: 2025-01-13
summary: HTML 基础标签、表格、表单、语义与页面实例。
summaryEn: HTML fundamentals covering core tags, tables, forms, semantic markup, and page examples.
sourceLabel: 原载于 CSDN
sourceLabelEn: Originally on CSDN
sourceUrl: https://blog.csdn.net/weixin_49119476/article/details/145116018
featured: false
---
# Web开发（一）HTML5


## 写在前面


参考黑马程序员[前端Web教程](https://www.bilibili.com/video/BV1kM4y127Li/)做的笔记，主要是想后面自己搭建网页玩。


这部分是前端HTML5+CSS3+移动web视频教程的HTML5部分。主要涉及到HTML的基础语法。


## HTML基础


### 标签定义


HTML定义


> HTML(HyperText Markup Language)，即超文本标记语言。
>
> 超文本：链接
>
> 标记：标签，带尖括号的文本。


![image-20250112165358466](../../assets/bb3a66375ed7a824b78f75c5.webp)




标签语法定义如下，但凡需要包裹内容的就是双标签，只有几个是单标签。


![image-20250112170719026](../../assets/777e280bf6adce786f0d68c3.webp)


### 基本骨架


在vscode中按`!`后配合`Enter/Tab`可以快速生成


![image-20250112171004109](../../assets/780b05a48cd1185c97b7b0c4.webp)


如下所示。
![image-20250112171447904](../../assets/8f07fccd5bcdf7d8e7547b3c.webp)




### 标签的关系


包括父子关系（嵌套关系）、兄弟关系（并列关系）。


如下所示，head和body就是兄弟关系，外面的html和内层head、body属于父子关系。


![image-20250112194823051](../../assets/63610e4d61be51060fbe36f9.webp)


### 注释


```
<!-- 注释内容 -->
```


### 标题标签


标题标签同typora自带的六级标题一样。标题标签会自动换行。一般来说h1标签在一个网页只用一次，用来放新闻标签或网页logo。


![image-20250112195737929](../../assets/64eee479a533a2b9bb234c38.webp)


### 段落标签


顾名思义，用于写文字的一段。


![image-20250112195925735](../../assets/ccb4a405f560431435108282.webp)


![image-20250112200311135](../../assets/2628d96f4a60c3883f90f622.webp)


### 换行和水平线标签


这两个都是单标签。


![image-20250112200629509](../../assets/62b4916835c1e701f09d53b9.webp)


换行中，浏览器不会识别代码中的Enter换行。因为不管是一个间隙还是多个间隙，浏览器可以识别为1个空格。如果要多个空格，就得输入`&nbsp;`


> `&nbsp;` 是 HTML 中的一个特殊字符实体（Entity），表示"不换行空格"（Non-Breaking Space）。它有以下几个主要作用：
>
> 1. 插入空格：在 HTML 中，多个连续的普通空格会被浏览器解析为一个空格，而`&nbsp;` 可以强制插入一个空格。
>
> 2. 保持不换行：它可以防止文本在这个位置换行。


示例结果如下：


```html
    <!-- 使用普通空格 -->
    第一行内容 第二行内容
    <br>
    <!-- 使用&nbsp; -->
    第一行内容&nbsp;第二行内容
    <br>
    <!-- 使用多个&nbsp;可以创建更大的间距 -->
    第一行内容&nbsp;&nbsp;&nbsp;第二行内容
```


![image-20250112201135040](../../assets/0de195cea25c9c98fba63cbb.png)


### 文本格式化标签


![image-20250112201633152](../../assets/6aaae60dd1d805448e314324.webp)


通常用strong、em、ins、del标签写文本格式化标签（而不是b,i,u,s）。


> em：emphasis
>
> ins：insert
>
> del：delete
>
> b：bold，即粗体
>
> i：italic，即斜体
>
> u：underline，即下划线
>
> s：strike-through，指的是穿过文本的删除线。	


![image-20250112201801148](../../assets/fd58a6587e5a7d9f11e81b01.webp)


### 图像标签


图片的URL存放图片的位置，


![image-20250112202959413](../../assets/719ac2d5caef14fac08a7304.webp)


vscode自带alt参数，alt是图片的替换文字，当图片显示错误时显示alt的文字。


![image-20250112203223168](../../assets/74cd91c1dd4817ca1ecafd79.webp)


主要用到alt参数和title参数。


![image-20250112203716125](../../assets/fc3ccff267f36a3b9551ba13.webp)


另外还有width和height属性，但它们通常通过CSS得到。如果指定width（height），浏览器会等比例缩放height（width）。
![image-20250112203628806](../../assets/1fe8e0410cfefdcce194fd13.webp)


路径指定，友情链接也属于绝对路径的应用。本地一般用相对路径。


![image-20250112204659946](../../assets/07fd73e2fce3e00c62fe653d.webp)


### 超链接标签


![image-20250112215415510](../../assets/c28fb9bd8df78d33415bb334.webp)


点击后跳转到其他页面，为双标签。如下所示，href中写目标网页地址


```
<a href="">跳转文字描述</a>
```


用target="_blank"可以选择新窗口打开。


![image-20250112215058312](../../assets/7949dc790cad19e6bfc24980.webp)


在开发初期，不知道超链接的跳转地址，href属性值写#，来表示空链接，不会跳转。


```
<a href="#">空链接</a>
```


### 音频、视频标签


#### 音频标签


音频在默认情况下不会自动播放。


![image-20250112215843777](../../assets/6c707f30242c4270847dd11b.webp)


control用于显示音频控制面板。**在HTML5中，如果属性名和属性值完全一样，那么可以简写为一个单词。**即下两者是等价的。


```tex
(1)controls = "controls"
(2)controls
```


![image-20250112220116756](../../assets/c23b822b9f6aacf536e375f9.webp)


对于loop、autoplay同样可以简写为一个单词。但是即使设置了autoplay属性，仍然无法播放，因为浏览器一般禁用自动播放功能。


![image-20250112220610895](../../assets/846f04307cc05bd7a59b848c.webp)


#### 视频标签


![image-20250112220716321](../../assets/e0dafb87fb0bd373cfe4dcd2.webp)


autoplay需要配合muted属性设置才能生效。否则不会自动播放。


![image-20250112220941834](../../assets/c427c8553890360792df0b4d.webp)




### 综合案例1——个人简介


#### 整体目标与代码


思路如下，从上到下，先整体后局部。


![image-20250112224524807](../../assets/6bd75697bf145dbe787f9551.webp)


完整代码：


```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>个人简介</title>
</head>
<body>
    <h1><strong>尤雨溪</strong></h1>
    <hr>
    <p>
        尤雨溪，前端框架<a href="#">Vue.js</a>的作者，<a href="#">HTML5</a>版Clear的打造人，独立开源开发者。曾就职于Google Creative Labs和Meteor Development Group。由于工作中大量接触开源的<a href="#">JavaScript</a>项目，最后自己也走上了开源之路，现全职开发和维护<a href="#">Vue.js</a>。
    </p>
    <img src="cat.gif" alt="一只猫的gif" title="一只猫的gif">
    <h2>学习经历</h2>
    <p>
        尤雨溪毕业于上海复旦附中，在美国完成大学学业，本科毕业于Colgate University，后在Parsons设计学院获得Design & Technology艺术硕士学位，任职于纽约Google Creative Lab。
    </p>
    <h2>主要成就</h2>
    <p>
        尤雨溪<strong>大学专业并非是计算机专业</strong> ，在大学期间他学习专业是室内艺术和艺术史，后来读了美术设计和技术的硕士，<ins>正是在读硕士期间，他偶然接触到了JavaScript ，从此被这门编程语言深深吸引，开启了自己的前端生涯。</ins>
    </p>
    <p>
        2014年2月，开发了一个前端开发库Vue.js。Vue.js 是构建 Web 界面的 JavaScript 库，是一个通过简洁的API提供高效的数据绑定和灵活的组件系统。
    </p>
    <h2>社会任职</h2>
    <p>
        2016年9月3日，在南京的JSConf上，Vue作者尤雨溪正式宣布加盟阿里巴巴Weex团队，尤雨溪称他将以技术顾问的身份加入Weex团队来做 Vue 和 Weex 的 JavaScript runtime 整合，目标是让大家能用 Vue 的语法跨三端。
    </p>
</body>
</html>
```


#### 小tips


一段的文字过长，可以用`alt+z`快捷键换行，方便观看。


![image-20250112222942895](../../assets/51eb3a247303cab61ffad514.webp)


如果要在段落中插入超链接，可以在光标后先打一个空格，这样就可以有vscode的编译提示。


![image-20250112223142402](../../assets/319f8a6ac3c1882d28c3a755.webp)


### 综合案例2——Vue简介


![image-20250112231502990](../../assets/82b19437ef0d2a2580ee45ce.webp)


完整代码如下


```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Vue简介</title>
</head>
<body>
    <h1>Vue.js</h1>
    <p>
        Vue (读音 /vjuː/，类似于 view) 是一套用于构建用户界面的渐进式JavaScript框架。 [5] 与其它大型框架不同的是，Vue 被设计为可以自底向上逐层应用。Vue 的核心库只关注视图层，不仅易于上手，还便于与第三方库或既有项目整合。另一方面，当与现代化的工具链以及各种支持类库结合使用时，Vue 也完全能够为复杂的单页应用（SPA）提供驱动。
    </p>
    <p>
        其作者为<a href="./test1_cv.html" target="_blank">尤雨溪</a>
    </p>
    <h2>主要功能</h2>
    <p>
        Vue.js是一套构建用户界面的渐进式框架。与其他重量级框架不同的是，Vue采用自底向上增量开发的设计。Vue 的核心库只关注视图层，并且非常容易学习，非常容易与其它库或已有项目整合。另一方面，Vue 完全有能力驱动采用单文件组件和Vue生态系统支持的库开发的复杂单页应用。
    </p>
    <p>
        Vue.js 的目标是通过尽可能简单的 API 实现响应的数据绑定和组合的视图组件。
    </p>
    <p>
        Vue.js 自身不是一个全能框架——它只聚焦于视图层。因此它非常容易学习，非常容易与其它库或已有项目整合。另一方面，在与相关工具和支持库一起使用时 [2] ，Vue.js 也能驱动复杂的单页应用。
    <video src="./vue.mp4" controls></video>
    </p>    
</body>
</html>
```




## HTML进阶语法


### 列表


一般来说，无序列表用的最多。


![image-20250113094311893](../../assets/b410f4d512937a9c015bf3f4.webp)


#### 无序列表


注意事项


> 1. ul标签中只能包裹li标签，无法包裹如段落p其他标签
> 2. li标签中可以包裹任何内容。
> 3. ul：unorder list


![image-20250113094427438](../../assets/d9b29b8d6c1777b050b96be2.webp)


![image-20250113094732888](../../assets/5acef656ae20302626dd07db.webp)


#### 有序列表


ol：ordered list


![image-20250113094948715](../../assets/98f6fd1eb3114a7906cf6486.webp)


#### 定义列表


> dl：define list
>
> dt：define title
>
> dd：define detail


![image-20250113095443181](../../assets/869e79718327a99d73c3bf3d.webp)


![1736733240509](../../assets/6e9b16a742a3f1d67ec1e78e.webp)


### 表格


与Excel表格类似。


> tr（table row）
>
> th（table headline）
>
> td（table data）


![image-20250113100218490](../../assets/1b2a0f2a4321091b8a807a09.webp)


![image-20250113100137526](../../assets/f61da29e8709d08052999f44.webp)


表格的结构，这儿的thead、tbody是给浏览器看的，目的是代码优化，浏览器更好识别内容。


![image-20250113100352705](../../assets/88ddaa81718f9c865036394d.webp)


![image-20250113100635054](../../assets/7194ae96e096aaf3a1584529.webp)


### 合并单元格


![image-20250113101820051](../../assets/ec5e228cd548a745cb2b953f.webp)


跨行合并例子
![image-20250113101948011](../../assets/c410865e5b75ff5293824cbf.webp)


跨列合并例子


![image-20250113102050759](../../assets/20f163cc21e7e9b498fff6a7.webp)


不能跨结构标签（thead，tbody，tfoot）合并，即不能合并tbody中的“李四”和tfoot中的“总结”。


![image-20250113102147288](../../assets/f564ee8230e355107ee264e0.webp)


### 表单


#### 定义


![image-20250113102403997](../../assets/0740f2de86f8dd79be8a3fe3.webp)


#### input标签


##### 基础


input为单标签


![image-20250113102524068](../../assets/8e2abc87bd73ff70bb7bac46.webp)


![image-20250113103108802](../../assets/83d26c1fe9f007432926e9a8.webp)


##### 占位文本


用于提示信息。


![image-20250113103217147](../../assets/4c3671d429141d96241c90da.webp)


![image-20250113103426937](../../assets/47e86761dcda10afcd13f23c.webp)


##### 单选框radio


![image-20250113103906459](../../assets/3400f39902df67f535edef67.webp)


![image-20250113103712944](../../assets/d49a0a21d55036bf975efa2f.webp)


设置默认选择“checked”，会默认选择对应单选框。


![image-20250113103813856](../../assets/7cdc45a843116d1730998ca3.webp)


##### 上传多个文件


![image-20250113103938364](../../assets/96967476efaf04d180d5a7bd.webp)


![image-20250113104037101](../../assets/b30dc713bbef4618b6a99361.webp)


##### 多选框checkbox


![image-20250113104205882](../../assets/d27a35724e80fc1c1d303866.webp)


![image-20250113104245842](../../assets/d1700a8ffa05b192f0b89e4a.webp)




#### 下拉菜单


![image-20250113104802766](../../assets/a83495a41325077865ef4a94.webp)


![image-20250113105011266](../../assets/1e8f2271dfb8be34e04c19c1.webp)


#### 文本域


默认的col和row不用html设计，而是后面用css设计。


![image-20250113105231976](../../assets/803595e922a710c5ffd5c99c.webp)


![image-20250113105439897](../../assets/27c407d089113762447c113c.webp)


这里应该在前面的方括号后面添加placeholder="请输入评论"，否则会和用户输入混淆。
![image-20250113105752705](../../assets/8e90c659c8e6cc0e2f655c4a.webp)


#### label标签


![image-20250113110006513](../../assets/50c3d75262d2ec5899ca6334.webp)


label有两种方法


![image-20250113110332551](../../assets/6db01b4558e1b63308b6cc12.webp)


完整写法代码示例


![image-20250113110201326](../../assets/7830c1c6dd7301c1482296cf.webp)


简易写法示例


![image-20250113110305947](../../assets/c4e1461a92fa4664b2b116b2.webp)


#### 按钮button


默认type属性为submit


![image-20250113111842573](../../assets/5b434541dc71e611b58df635.webp)


需要定义form标签，来定义表单区域。


![image-20250113112158335](../../assets/5b60f0456f894cfaf84bb3c5.webp)


#### 无语义的布局标签


![image-20250113112544573](../../assets/714412f62ffcf97bb989dbc1.webp)


div一般称为大盒子，span称为小盒子。


![image-20250113112734677](../../assets/71ac9f4dca503c902236e218.webp)


使用示例，三个红框都是用div标签隔出来的。


![image-20250113112904659](../../assets/160b3ebab1b0f96f760b04fa.webp)


#### 字符实体


> lt：less than
>
> gt：greater than
>
> 中文字符大小的空格字符：`&emsp;`


![image-20250113114104546](../../assets/001dd5f6d5ae6603dd25e9d0.webp)


![image-20250113114330458](../../assets/8b583832bd3a0d92c0ecb8b2.webp)


### 综合案例1——体育新闻列表



对应实现代码如下：


```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>体育新闻列表</title>
</head>
<body>
    <ul>
        <li>
            <img src="./img/1.jpg" alt="主帅安东尼奥回西班牙休假 国青抵达海口进行隔离">
            <h3>主帅安东尼奥回西班牙休假 国青抵达海口进行隔离</h3>
        </li>
        <li>
            <img src="./img/2.jpg" alt="梅州主帅：申花有强有力的教练组 球员体能水平高">
            <h3>梅州主帅：申花有强有力的教练组 球员体能水平高</h3>
        </li>
        <li>
            <img src="./img/3.jpg" alt="马德兴:00后球员将首登亚洲舞台 调整心态才务实">
            <h3>马德兴:00后球员将首登亚洲舞台 调整心态才务实</h3>
        </li>
    </ul>
</body>
</html>
```


### 综合案例2——注册信息


完成示例：


![image-20250113140250395](../../assets/f5830388d04f06316353dec7.webp)


这儿的确认密码和密码相同是通过js确认的，现在只需要设计出样式即可。


```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>注册信息</title>
</head>
<body>
    <h1>注册信息</h1>
    <form action="">
        <h2>个人信息</h2>
        <label>姓名：</label><input type="text" placeholder="请输入真实姓名">
        <br><br>
        <label>密码：</label><input type = "password" placeholder="请输入密码">
        <br><br>
        <label>确认密码：</label><input type = "password" placeholder="请再次输入密码">
        <br><br>
        <label>性别：</label>
        <label><input type="radio" name="gender">男</label>
        <label><input type="radio" name="gender" checked>女</label>
        <br><br>
        <label>居住城市：</label>
        <select>
            <option>北京</option>
            <option>上海</option>
            <option>广州</option>
            <option>深圳</option>
            <option selected>武汉</option>
        </select>

        <h2>教育经历</h2>
        <label>最高学历：</label>
        <select>
            <option>本科</option>
            <option selected>硕士</option>
            <option>博士</option>
            <option>大专</option>
        </select>
        <br><br>
        <label>学校名称：</label>
        <input type="text">
        <br><br>
        <label>所学专业：</label>
        <input type="text">
        <br><br>
        <label>在校时间：</label>
        <select>
            <option>2015</option>
            <option>2016</option>
            <option>2017</option>
            <option>2018</option>
        </select>
        --
        <select>
            <option>2019</option>
            <option>2020</option>
            <option>2021</option>
            <option>2022</option>
        </select>
        <h2>工作经历</h2>
        <label>公司名称：</label>
        <input type="text">
        <br><br>
        <label>工作描述：</label>
        <br>
        <textarea placeholder="请输入工作描述"></textarea>
        <br><br>
        <label><input type="checkbox">已阅读并同意以下协议:</label>
        <br>
        <ul>
            <li>
                <a href="#">《用户服务协议》</a>
            </li>
            <li>
                <a href="#">《隐私政策》</a>
            </li>
        </ul>
        <br><br>
        <button>免费注册</button>
        <button type="reset">重新填写</button>
    </form>

</body>
</html>

