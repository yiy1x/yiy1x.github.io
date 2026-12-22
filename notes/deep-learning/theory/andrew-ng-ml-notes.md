---
slug: andrew-ng-ml-notes
title: 吴恩达机器学习笔记
titleEn: Andrew Ng Machine Learning Notes
date: 2024-04-29
summary: 吴恩达机器学习课程的学习记录与课程截图。
summaryEn: Study notes and lecture screenshots from Andrew Ng's 2022 Machine Learning course.
sourceLabel: 原载于 CSDN
sourceLabelEn: Originally on CSDN
sourceUrl: https://blog.csdn.net/weixin_49119476/article/details/138317667
featured: false
---
# 吴恩达机器学习笔记

看吴恩达机器学习（2022）做的学习笔记，自己复习用。


# 第一课监督学习


## 1.1-2.6节，基础定义


机器学习分为监督学习和无监督学习、（强化学习）。


### 监督学习（supervised learning）


监督学习（supervised learning)分为回归和分类问题。 


x->y的映射


> 回归regression：y取任意值
>
> 分类classification：y取有限值，如0,1等。而且数字之间没有大小区别，只是指明不同class(category)


![在这里插入图片描述](../../assets/fa28bbbd144aba3574aee1c6.webp)



### 无监督学习（unsupervised learning）


无监督学习（unsupervised learning）有聚类、异常检测和降维三个应用

![在这里插入图片描述](../../assets/1b9e820d6ccdf88d8d9217e3.webp)




clusering algorithm


![在这里插入图片描述](../../assets/17b5903661507d563e2ef5e6.webp)



 没有给出y值，而将未标志的的数据分为不同类（聚类问题）




获取没有标签的数据并自动分组到集群中


![在这里插入图片描述](../../assets/5e392c6943c601111990c195.webp)



没有说把zoo、熊猫等化为一类，而是由算法自动找出相似的类别化为一类。




## 3.1-3.2线性回归模型


**了解监督学习的过程。本节介绍监督学习**的第一个model，Linear Regression Model。


如下，用直线模拟。regression model

![在这里插入图片描述](../../assets/748e1ff6949c79765583b6d7.webp)




一些专有名词


![在这里插入图片描述](../../assets/c5f9c0f732f16bd4ce2d14ba.webp)![在这里插入图片描述](../../assets/aabd0e4f4b6e08082901d099.webp)



prediction y-hat 


target y




one variable = univariate 单变量


linear regression




## 3.3-3.6 cost function


parameters:参数


coeffcients:系数


weights


![在这里插入图片描述](../../assets/eb86fd4dfd7288ec7fee1428.webp)


![在这里插入图片描述](../../assets/05fcc19b7c4dfa9c28227898.webp)





为简化，假设b=0，考虑（1,1），（2,2），（3，3）


![在这里插入图片描述](../../assets/5a648ba518fc3898ef6833aa.webp)



线性回归就是确定w和b参数，使J（W,B)最小。




接下来考虑b!=0的情况
![在这里插入图片描述](../../assets/e9eef48ed26120e728a30e87.webp)![在这里插入图片描述](../../assets/15a12c9ea0b7d68ff0897ab0.webp)![在这里插入图片描述](../../assets/b07996be31e5e9174dc51d98.webp)






## 4.1-4.6梯度下降gradient descent


### 含义


一种更系统的选择w和b的方法，适用于各种模型，不止线性回归模型。


![在这里插入图片描述](../../assets/c1596101e146e03145c904f6.webp)



可能有多个局部最小值
![在这里插入图片描述](../../assets/fcf5f634c0a5eaf7591c090c.webp)





### 数学公式


ALpha：α，学习率


需要同时更新，如左侧


![在这里插入图片描述](../../assets/26fde9c9c0b66c93d7d34aa7.webp)





为简化，令b=0，只观察w
![在这里插入图片描述](../../assets/6ad4b51a368fd3cdb0bd5fa2.webp)





### ALpha学习率


Alpha太小的话，过程很慢，浪费时间。


太大，在最小值左右摇摆，，由于导数原因，结果越来越差。
![在这里插入图片描述](../../assets/500a942fbfef2e91d5468559.webp)



学习率不变，最后也能找到局部最小值


![在这里插入图片描述](../../assets/760ef5addb6110ecb29f9e62.webp)![在这里插入图片描述](../../assets/f8a907220b20290500b1e6a9.webp)






### 用于线性回归的梯度下降


cost function : 均方误差


![在这里插入图片描述](../../assets/e1ee8240014bd07fa9adde98.webp)





线性函数是凸函数：convex function，只有一个全局最小值，没有任何局部最小值。


![在这里插入图片描述](../../assets/ee362f8274b02ca5a7bf4ae4.webp)



### batch gradient descent


用一整个批量的数据进行梯度下降计算
![在这里插入图片描述](../../assets/3922f45818b2f47ecd926e8f.webp)





## 第二周


## 1.1-1.4多个input features


### 符号表示


**一些定义，见下图**
![在这里插入图片描述](../../assets/6924905d85d431885a442958.webp)





### multible linear regression


不叫multivariate regression


![在这里插入图片描述](../../assets/83ee625dc07dc7f1c4fa1564.webp)





### 向量化计算dot(w,b)


![在这里插入图片描述](../../assets/5a3bb3d9d08e2a37272c3b15.webp)![在这里插入图片描述](../../assets/744c397f40eeb74a022ea4d4.webp)
![在这里插入图片描述](../../assets/668fb1e114d678537d596bb8.webp)






### 多元线性回归的梯度下降法


更新


![在这里插入图片描述](../../assets/4fa599c4c38f591a8670907d.webp)





### 正规方程normal equation


被用于机器学习库并调用线性回归，被用于寻找w和b的方法
![在这里插入图片描述](../../assets/15b4750736c593dbbf5541aa.webp)



## 2.1-2.6 参数处理


### 特征缩放feature scaling 


对于feature ——input x 的处理


好像就是特征的归一化处理。


由于大小不同，导致最后椭圆成扁平状。
![在这里插入图片描述](../../assets/4eaa3820ebba9b817b6768f7.webp)


![在这里插入图片描述](../../assets/9165076c6c62bc0a3ba3a507.webp)






归一化三种方法：


#### 按最大值归一化


![在这里插入图片描述](../../assets/d120e77b647a667d833ebed2.webp)



#### mean normalization（均值归一化）


u为均值，即平均数。


![在这里插入图片描述](../../assets/49f19739273f010ebda19f1a.webp)



#### Z-score normalization


分母从mean normalization中的max-min


变成了标准差


![在这里插入图片描述](../../assets/8fb386ea2b75fa3d897552af.webp)





###  learning curve（学习曲线）


判断何时收敛的方法之一，另外一种是自动收敛测试用epsilon。


iteration:迭代次数


![在这里插入图片描述](../../assets/feae903d69573bb5890a811f.webp)





### ALpha选取


当出现上面两张图时，可能是因为learning rate too big。


通过设置非常小的ALpha，来判断是代码错误还是学习率太大。


如果最后J曲线一直下降，则是学习率太大，


否则可能是代码错误。


![在这里插入图片描述](../../assets/0885a0bb4b40f6875cbd07fb.webp)





如何选择


![在这里插入图片描述](../../assets/aea7adbd7c8b3771773d5eaf.webp)







### feature engineering特征工程


根据已有的特征来选取新特征，如下面的房屋面积的选取


![在这里插入图片描述](../../assets/25063441cc483ee4f469f999.webp)





### 多项式回归polynomial regression


顾名思义，多项式回归，$x^1->x^2->x^3$


值得注意的是，此时尤其需要进行feature scaling
![在这里插入图片描述](../../assets/8dfb6d0aaba00cdf2d3114ae.webp)






## 第三周——分类问题


学习分类问题classification


## 1.1-3.1 logistic regression


### 引入


含义


binary classification：二元分类


class = category 类


![在这里插入图片描述](../../assets/e651961539d7dc66b270ac57.webp)







为什么线性回归不适合classification


如下图，最右侧的X导致出现了错误的分类，而且错的很离谱。


红框内展示了下几节要讲的东西，逻辑回归和决策边界。
![在这里插入图片描述](../../assets/b7855265cdb1e0ff394c3cc0.webp)





### 定义


sigmoid函数
![在这里插入图片描述](../../assets/1cf1672733a71a25918ae2b3.webp)



对应，在最外层加入sigmoid函数（有点像激活函数），就是逻辑回归算法
![在这里插入图片描述](../../assets/125e8a8313d5397bffd6c997.webp)
![在这里插入图片描述](../../assets/d2a9766f9154a44b7f424f51.webp)








### decision boundary


关于什么时候分类为0，什么时候分类为1.以阈值0.5为例进行简单的数学推导。
![在这里插入图片描述](../../assets/6e3fb4e72ffbcc492e4d6fa2.webp)




用两个特征为例，决策边界就是z等于0的时候（阈值为0.5）
![在这里插入图片描述](../../assets/1a509d8dcbdcd555f4dad75b.webp)





非线性的例子，方法相同。
![在这里插入图片描述](../../assets/fe4a72e012fe869398e9b122.webp)


![在这里插入图片描述](../../assets/ba2ca9bfc06825f7ef8c5556.webp)





### cost function for logistic regression（loss function)


均方误差不适用与logistic regression。


**loss funcion:单个样本的损失函数**
![在这里插入图片描述](../../assets/1a406b43e7d53eb07ca23b45.webp)




举一个新的loss function的例子，如下。


可以看到，当真实值为1，预测值也为1时，loss趋近于0


当真实值为1，预测的f取值0.1时，对应的y-hat到了正无穷，loss趋近无穷


![在这里插入图片描述](../../assets/6a44d64ffba6765718f5547a.webp)




当真实值为0，原理相同。
![在这里插入图片描述](../../assets/f07dd2dbf2e091686d1d5bec.webp)


![在这里插入图片描述](../../assets/dfdd5853b70e553c72ebfc18.webp)






### simplified cost function


首先简化loss function
![在这里插入图片描述](../../assets/07bb6cdf1b74a775ff227702.webp)




接下来简化cost function


QA:关于为什么选择这个loss funcion：


A:使用最大似然估计从统计中推导而来
![在这里插入图片描述](../../assets/023910f5d21618c58d1b4689.webp)



![在这里插入图片描述](../../assets/ae97960f762621963112e2ab.webp)





### 运用梯度下降


求导数，建议手推一次
![在这里插入图片描述](../../assets/9ce69cb096eeb8137b7b8fbb.webp)



两者看起来一样，但是实际上完全不同
![在这里插入图片描述](../../assets/0fa357f0f4884230d7eb8b31.webp)




和线性回归的处理方法相似：


包括学习曲线、向量化、feature scaling
![在这里插入图片描述](../../assets/2a52bca7958d80a5bd3a1bcc.webp)



## 4.1-4.5 过拟合和正则化


### overfitting


欠拟合:underfitting, high  bias(高偏差)


泛化generalization


过拟合: overfitting, high variance（高方差）




回归：regression的例子


![在这里插入图片描述](../../assets/fab4d92b59ca7fe2da5e2ab6.webp)



分类问题。


![在这里插入图片描述](../../assets/cc79d10c8fb59e14a1ec0d1b.webp)





### 解决过拟合的方法


方法一：收集更多的训练数据。


![在这里插入图片描述](../../assets/51333a8a869309d1d4d1759a.webp)



方法二：收集更少的数据特征：不要用太多的多项式特征。
![在这里插入图片描述](../../assets/b0658859444f8ab3fb03ea11.webp)



方法三：正则化


一个比方法二更加松的限制方法，可以看李沐的相关介绍。


能保留所有特征，只是防止特征过大。


正则化只对W进行限制，对b限制或者不限制没有没有太大区别。
![在这里插入图片描述](../../assets/5492c489df8cd942b7e5dfe3.webp)






总结：三个方法。
![在这里插入图片描述](../../assets/27f446798d63409a8d0b9d70.webp)






### 正则化


#### 定义和性质


举例子，在cost function中加入额外式子——下列红框，作为新的cost function，会使得w3和w4权重减小。
![在这里插入图片描述](../../assets/2b2b52efaba0e865e7f75303.webp)





lambda:入，正则化参数


红框可加可不加


![在这里插入图片描述](../../assets/8ede9b1e0eeca24955b5d46d.webp)



lambda的选择，过大或过小结果都不好。


![在这里插入图片描述](../../assets/dd0cfb5ebdf531efdd9b2c74.webp)





#### regularized Linear Regression


比之前多了一个导数项。
![在这里插入图片描述](../../assets/2d9203097fcc8bedaf72230c.webp)




深入理解含义。


可以看到，每次更新wj乘以一个略微小的数来进行迭代更新，收缩了wj的值


![在这里插入图片描述](../../assets/a3b59dcf9dbe267a0b3fedfd.webp)![在这里插入图片描述](../../assets/76c3f492ae52c8eb62aa1a05.webp)






推导过程。


![在这里插入图片描述](../../assets/30c698bc46708fa33d3fd9f2.webp)





#### regularized logistic regression


![在这里插入图片描述](../../assets/456413b38d0ea57aa4e2d788.webp)



深入理解含义。


![在这里插入图片描述](../../assets/fc64638de2f2f1752df3dfb0.webp)





# 第二课 深度学习


四周课程简介


![在这里插入图片描述](../../assets/476ad4b9289db432ee1d516d.webp)



## 第一周 Neural network基础


## 1.1-2.3 什么是Neural networks


### 历史


![在这里插入图片描述](../../assets/f6d4ab1210841e75210fc637.webp)



![在这里插入图片描述](../../assets/6d4c7a6eee919adab73da299.webp)



### 概念


affordability:可负担性；awareness：知名度；perceived quality：高质量


input layer


hidden layer


output layer


![在这里插入图片描述](../../assets/2fe6bd8c5a26d156408d420d.webp)



考虑这个例子，在hidden layer（假设只有一层）到output layer之间，就是一层logistic regression。


从这个角度来说，神经网络可以学习自身的特征，并进一步做出更准确的预测。（特征工程），神经网络相当于可以学习，自己做特征过程
![在这里插入图片描述](../../assets/bac334709eaeb3a938494066.webp)![在这里插入图片描述](../../assets/3f4b5bc24a76a4ace31afef4.webp)






多重隐藏层的神经网络，也叫多层感知器（multilayer perception)


### 人脸识别的例子


输入向量X


![在这里插入图片描述](../../assets/bc98d0a31e062fa06ebdc214.webp)



关于识别过程的理解。第一个隐藏层可能在识别边缘，如线等；第二个隐藏层可能是识别一个鼻子或者眼睛，第三最后检测面部与不同面部形状的对应程度。


也可以对应不同大小的特征，第一个找小的，第二个找大一点，第三更大。


![在这里插入图片描述](../../assets/15b496dda49dd8e005c7f1d8.webp)





### Neural network layer


可以看到用上标方括号表示所属层，


可以看到第一层输出了$a^{[1]}$


![在这里插入图片描述](../../assets/8bdea30167d3bfc9febdfdd1.webp)



我们查看第二层，即输出层，放大如下，最终输出$a^{[2]}$


![在这里插入图片描述](../../assets/f2fde7757a7f700d8007c924.webp)



最后得到结果为0.84，根据设置可知结果为1。
![在这里插入图片描述](../../assets/eab8be6d8671ff51f1dbd0a2.webp)





### complex neural  network


**神经网络层数：包括输出层和隐藏层，不包括输入层**


如下图，层数为4


![在这里插入图片描述](../../assets/3a91577b8cdc1ee33f1ebdf1.webp)



关于上下标的理解


上标代表层layer


下标代表该层的某个单元j （units)


a[0] = input x 


**激活函数**


![在这里插入图片描述](../../assets/2b3e0de721a31c5c97785a34.webp)





### forward porpagation（前向传播）


识别0和1。
![在这里插入图片描述](../../assets/0f2797e52c496455e640cfa0.webp)


![在这里插入图片描述](../../assets/7800c693daf377b9e47512a2.webp)![在这里插入图片描述](../../assets/025d358543a9b90f53053162.webp)![在这里插入图片描述](../../assets/464e1ef6b0078a33a223c91b.webp)











由于从a1->a2->a3，所以叫前向传播




## 3.1- neutal networks代码实现（TensorFlow）


### 举例


以TensorFlow为例。由于主要学pytorch，该部分了解即可。


![在这里插入图片描述](../../assets/895edc361bc6a693f2e5b01a.webp)



另外一个例子。


![在这里插入图片描述](../../assets/f83b6585616261099315c659.webp)



### data in TensorFlow and Numpy


吴恩达喜欢在numpy上处理数据，然后转换到TensorFlow上进行计算，最后再转换成numpy的数据形式。


a1.numpy()


![在这里插入图片描述](../../assets/322c8d2295e9bdce0f32fc0a.webp)





### bulid a neural network


 如何定义层数


如何定义model


定义输入数据x,y


定义训练器和拟合函数（下周讲）


预测新的值（model.predict(x_new))


![在这里插入图片描述](../../assets/84cb04f66771fcf2b4ed2798.webp)



另外一个例子


![在这里插入图片描述](../../assets/90289b7c13b0e0415dbd764c.webp)



另外一种写法


![在这里插入图片描述](../../assets/09207e60423e184f896cf3ca.webp)





### detail of code


关于第一层的a[1]如何获得


![在这里插入图片描述](../../assets/5a3b6aef234b1a7f5d310fab.webp)



第二层的计算


![在这里插入图片描述](../../assets/b3de73e1317e3bd2a50b0c0e.webp)







