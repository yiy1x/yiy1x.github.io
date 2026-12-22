---
slug: python-for-cpp-devs
title: 面向 C++ 选手的 Python 学习笔记
titleEn: Python Notes for a C++ Programmer
date: 2024-05-09
summary: 从 C++ 转向 Python 时记录的语法、容器、函数和常用操作。
summaryEn: Syntax, containers, functions, and everyday idioms when moving from C++ to Python.
sourceLabel: 原载于 CSDN
sourceLabelEn: Originally on CSDN
sourceUrl: https://blog.csdn.net/weixin_49119476/article/details/138620112
featured: false
---
# 【python】C++选手的python学习笔记


## 写在前面


这篇博客是C++选手看“黑马程序员python教程”的学习笔记，供自己复习用。由于博主学过了C++，因此部分学习过程的内容会跳过。后面（应该）会不定期更新写Python代码时遇到的Python语法和函数。


个人感觉Python和C++的最大区别是容器的不同。掌握了Python中容器的用法，特别是列表List的用法，对于C++选手来说就基本能使用Python了。




## print


### 输出方法


黑马里面介绍了两种方法——利用百分号%实现占位和f"内容{变量}"，例子如下：


```python
num = 3.14159
num2 = 114514
str = "一个字符串string"
#方法一，利用百分号%实现占位。
print("这是整数%d,这是浮点数%f,这是字符串%s" %(num2,num,str))

#方法二，f"内容{变量}"
print(f"这是整数{num2},这是浮点数{num},这是字符串{str}")
```




另外还有一种Python的的格式字符串函数，名为fotmat。它通过花括号{}来完成字符串格式化。个人喜欢这种方法。


```python
print("这是整数{},这是浮点数{},这是字符串{}".format(num2,num,str))
```




### 输出格式


#### 数字精度控制


主要控制浮点数的格式，形如"%5.2f"：宽度控制在5位、小数点精度设置为2。


![img](../../../assets/0b2d72e831279cf911bf7e2c.webp)


例子如下，输出形式在图片右上角。


![img](../../../assets/c4d54668e5c7b8c1bb4973da.webp)




#### 换行设置与制表符


利用end = ' '实现输出不换行控制。


![img](../../../assets/a47e607cc67a9dd0fab05d52.webp)


利用'\t'输出制表符（四个空格）


![img](../../../assets/aa2e7e86c99094d719d6ac84.webp)




## for循环


### 基础


for循环是一种”轮询“机制，是对一批内容的”逐个处理“，即遍历循环。和C++相比起来，python中的for循环一般是正序，倒序处理起来相对没有C++简洁。核心语法是 `for 变量 in 被处理的数据`


![img](../../../assets/11bbf0e7ca352ba0568c70bd.webp)




### range语句


![img](../../../assets/42f36c11abd3ed376fcefa2e.webp)


range语法举例如下，注意是左闭右开。


可以通过这个方法设定step完成倒序输出，但是感觉不如直接用reverse颠倒字符串来的方便。


```python
num1 = 0
num2 = 10
str = "一个字符串string"

for i in range(num1,num2,1):
    print(i,end ='')
#输出：0123456789

for i in range(len(str)-1,-1,-1):
    print(str[i],end='')
#输出：gnirts串符字个一
```




## None类型


三种场景，函数无返回值、等同于False、定义变量。


![image-20240503212648509](../../../assets/248a325c1bae098cd829fca6.webp)




## 容器


### 列表list


#### 基本语法


![img](../../../assets/3079f3a11d32ade291312629.webp)


python中列表list的定义同C++中数组有点相似。**值得注意的是，python列表中的元素可以为不同数据类型，而且支持嵌套。**


```python
my_list = ['str',123,True]
my_list2 = [[1,2,3],[4,5,6]]
```




列表可以反向索引。


![img](../../../assets/59f8e7eb0580cc9655766c9d.webp)




#### 功能


修改(insert,append)


![img](../../../assets/811076fda0fcea1934263153.webp)


查询(len)


![img](../../../assets/14c27a66844070361f4b3f2c.webp)


方法总览如下，只需要大致了解，不需要完全掌握。


![img](../../../assets/94f7f433c3de9ed524f701c3.webp)


### 元组tuple


![img](../../../assets/231c6497413767ad1f7cac6e.webp)


![img](../../../assets/1ab651e698af6d3fe7368c03.webp)


### 字符串string


#### 基础方法


下标索引，replace替换，统计出现次数，统计字符串长度等。


```python
my_str = "itheima and itcast"
# 通过下标索引取值
value = my_str[2]
value2 = my_str[-16]
print(f"从字符串{my_str}取下标为2的元素。值是：{value},取下标为-16的元素。值是：{value2}")
#从字符串itheima and itcast取下标为2的元素。值是：h,取下标为-16的元素。值是：h

# index方法
value = my_str.index("and")
print(f"在字符串{my_str}中查找and，其起始下标是：{value}")
#在字符串itheima and itcast中查找and，其起始下标是：8

# replace方法
new_my_str = my_str.replace("it", "程序")
print(f"将字符串{my_str}，进行替换后得到：{new_my_str}")
#将字符串itheima and itcast，进行替换后得到：程序heima and 程序cast

# 统计字符串中某字符串的出现次数, count
my_str = "itheima and itcast"
count = my_str.count("it")
print(f"字符串{my_str}中it出现的次数是：{count}")
#字符串itheima and itcast中it出现的次数是：2

# 统计字符串的长度, len()
num = len(my_str)
print(f"字符串{my_str}的长度是：{num}")
#字符串itheima and itcast的长度是：18
```




#### 分割字符串split


按照指定的分隔符字符串，将字符串划分为多个字符串，并存入列表对象中（字符串本身不变）。


```python
# split方法
my_str = "hello python itheima itcast"
my_str_list = my_str.split(" ")
print(f"将字符串{my_str}进行split切分后得到：{my_str_list}, 类型是：{type(my_str_list)}")
#将字符串hello python itheima itcast进行split切分后得到：['hello', 'python', 'itheima', 'itcast'], 类型是：<class 'list'>
```




#### 字符串规整strip


​	
![微信图片_20240504112728](../../../assets/fe641f6560b8844408d3a566.webp)




### 数据容器（序列）的切片


可用下标索引的一类数据容器，即线性存储的容器。


![img](../../../assets/4d539b9e2b4c7b6b8bdd5d9a.webp)


切片方式类似MATLAB。


![img](../../../assets/3c53015e5e9e4d48533ce7e2.webp)




切片举例：


```python
# 对list进行切片，从1开始，4结束，步长1
my_list = [0, 1, 2, 3, 4, 5, 6]
result1 = my_list[1:4]      # 步长默认是1，所以可以省略不写
print(f"结果1：{result1}")

# 对tuple进行切片，从头开始，到最后结束，步长1
my_tuple = (0, 1, 2, 3, 4, 5, 6)
result2 = my_tuple[:]     # 起始和结束不写表示从头到尾，步长为1可以省略
print(f"结果2：{result2}")

# 对str进行切片，从头开始，到最后结束，步长2
my_str = "01234567"
result3 = my_str[::2]
print(f"结果3：{result3}")

# 对str进行切片，从头开始，到最后结束，步长-1
my_str = "01234567"
result4 = my_str[::-1]          # 等同于将序列反转了
print(f"结果4：{result4}")

# 对列表进行切片，从3开始，到1结束，步长-1
my_list = [0, 1, 2, 3, 4, 5, 6]
result5 = my_list[3:1:-1]
print(f"结果5：{result5}")

# 对元组进行切片，从头开始，到尾结束，步长-2
my_tuple = (0, 1, 2, 3, 4, 5, 6)
result6 = my_tuple[::-2]
print(f"结果6：{result6}")
```


对应结果如下：


![image-20240504114045098](../../../assets/8ea585e77eb008449f88fca4.webp)




### 集合set


等同于C++中的set。


```python
#定义集合字面量
{元素，元素，······，元素}
#定义集合变量
变量名称 = {元素，元素，······，元素}
#定义空集合
变量名称 = set()
```




### 字典dict


等同于C++中的map。


![img](../../../assets/e91c621c598dae65e0260fd4.webp)


注意事项：


1. 字典的键值对Key不可以重复，重复等同于覆盖原有数据。
2. Key和Value可以是任意类型（Key不可以为字典）




遍历字典的方式：


```python
# 获取全部的key
my_dict = {"周杰轮": 99, "林俊节": 88, "张学油": 77}
keys = my_dict.keys()
print(f"字典的全部keys是：{keys}")
# 遍历字典
# 方式1：通过获取到全部的key来完成遍历
for key in keys:
    print(f"字典的key是:{key}")
    print(f"字典的value是：{my_dict[key]}")

# 方式2：直接对字典进行for循环，每一次循环都是直接得到key
for key in my_dict:
    print(f"2字典的key是:{key}")
    print(f"2字典的value是：{my_dict[key]}")
```




字典常用语法总结


![img](../../../assets/1f255616220115f03f1a08d4.webp)




### 容器通用方法总览


![img](../../../assets/b84baa0e8e150f3d75514097.webp)




## 函数传参


### 关键字参数


![img](../../../assets/ab93e2bb8f56d30441f1fec7.webp)




### 不定长参数


#### 位置传递（*args）


![img](../../../assets/1c72c665066ba75aaeaf78c5.webp)


#### 关键字传递


![img](../../../assets/6d941300c4bf070872804a42.webp)


![在这里插入图片描述](../../../assets/41e885ccbf4c8a23e1551c89.webp)




### 匿名函数


#### 函数作为参数传递


这是一种计算逻辑的传递，而不是数据的传递。


![img](../../../assets/1c6abf6f200d58745a5de521.webp)


#### lambda匿名函数


![12](../../../assets/7cd6f13590825c5533fc88f0.webp)


代码举例如下，lambda匿名函数作用很大，应用范围很广。


![img](../../../assets/ed26f370ae5fbef402bd6c9a.webp)




## 文件读写


### 文件读取


#### open函数


![img](../../../assets/830a537650fe59464b6e914b.webp)


#### with open语句


一般读取文件采用的是with open语句，这样可以在操作完成后自动关闭文件，避免遗忘掉close方法以致忘记关闭文件。


通过for循环来循环读取文件：


```python
with open(filename,"r",encoding="UTF-8") as f:
    for line in f:
        print(line)
```




#### read、readlines方法


![img](../../../assets/11f37ce807e27a09fc38e761.webp)


值得注意的是，文件读取操作利用指针进行字符定位，所以文件打开后，调用读取方法会影响下一次调用读取方法的初始位置。


```python
#文件内容： "123\n456\n789\n"
with open(filename,"r",encoding="UTF-8") as f:
    print(f.read(2))#12
    print(f.readlines())#['3\n', '456\n', '789\n']
```


#### readline


一次读取一行的内容


```python
#文件内容： "123\n456\n789\n"
with open(filename,"r",encoding="UTF-8") as f:
    print(f.readline())#123\n
    print(f.readline())#456\n
    print(f.readline())#789\n
```


#### 


### 文件写出


基本和文件读取差不多，模式分为


> "w"覆盖写入
>
> "a"追加写入


例子如下：


```python
#文件内容： "123\n456\n789\n"
with open(filename,"w",encoding="UTF-8") as f:
    f.write("temp\n")#'temp\n'
    
with open(filename,"a",encoding="UTF-8") as f:
    f.write("str\n")#'temp\nstr\n'
```


#### 


## 异常的捕获


### 常规异常


![image-20240509105428407](../../../assets/da7f62e83d6dc0f20c42955c.webp)




比如我们尝试以“r"模式打开文件，如果文件不存在，我们以"w"模式打开。


![在这里插入图片描述](../../../assets/c41f7c1a5327600db4ab1c01.webp)






这种方法可以捕获全部异常，也可以给出异常类型，如下：


```python
try:
	1/0
except Exception as e:
	print(e)#division by zero
```




### 指定异常


![image-20240509110602673](../../../assets/fff4ae5ae2855f53ebaf9609.webp)




值得注意的是，**如果尝试执行的代码的异常类型和要捕获的异常类型不一致，则无法捕获异常**。我们可以通过异常的这种性质完成我们需要的一些操作，比如利用字典计数：


```python
#data_dict = {}
try:
    data_dict[str] +=1
except KeyError:  # str doesn't exist
    data_dict[str] = 1
```




### 多个异常


![img](../../../assets/8ecbff8a7b15d23f16a09192.webp)




### 异常的else和finally语法


![img](../../../assets/abb05cbe7d45c59f0538f503.webp)


![image-20240509111843129](../../../assets/c17569908876f35382f9e980.webp)

## 模块和包


### 模块


#### 基础概念


![img](../../../assets/7ba11a5f7ee4b1098532e70f.webp)


#### 导入方式


![img](../../../assets/7268f15df3e4e8c6168cb36c.webp)


例子如下，我们以`import 模块名`和`from 模块名 import *`为例导入time的sleep函数：


```python
#方法一 使用import导入time模块
import time as tt
tt.sleep(5)

#方法二 使用from 模块名 import *导入time模块的所有函数
from time import *
sleep(5)
```


#### 自定义模块

##### 基础


![img](../../../assets/b2de3e58192fb4f1a7ed7ac3.webp)


值得注意的是，当导入多个模块后，如果模块内有同名功能（函数），当调用这个同名功能（函数）的时候，**调用到的是后面导入的模块的功能（函数）。**




我们可以通过写列表\__all__来实现模块的部分导入，例子如下：


![img](../../../assets/101134687db2f71a4c4b0fdf.webp)




##### 测试模块


引入了main函数来区分当前运行的模块。


![img](../../../assets/1f840dee1fbd91524d8c37e6.webp)

### 包


包的主要作用是帮助我们管理模块。包的本质是模块，但是它包含多个模块。


![img](../../../assets/1188c4452853a5de43ac6991.webp)


创建包的步骤如下所示。其中init可以为空。


![img](../../../assets/7b0e17c3beee7acbf5044f42.webp)


导入包有下列两种方式：


```python
#方法一，此方法init模块中的__all__变量对import无效，因为是直接导入模块
import 包名.模块名
#包名.模块名.目标功能

#方法二，此方法必须在init模块中设置__all__变量，控制允许导入的模块列表
from 包名 import *
#模块名.目标功能
```





