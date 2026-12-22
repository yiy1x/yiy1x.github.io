---
slug: hung-yi-lee-ml-notes
title: 李宏毅机器学习笔记
titleEn: Hung-yi Lee Machine Learning Notes
date: 2024-04-29
summary: 李宏毅机器学习课程中优化方法、CNN 与 self-attention 的学习记录。
summaryEn: Course notes covering optimization techniques, CNNs, and self-attention from Hung-yi Lee's ML lectures.
sourceLabel: 原载于 CSDN
sourceLabelEn: Originally on CSDN
sourceUrl: https://blog.csdn.net/weixin_49119476/article/details/138314932
featured: false
---
# 李宏毅机器学习笔记

看李宏毅的机器学习总结的笔记，自己复习用。


## 神经网络训练效果不好解决方法


### 局部最小和鞍点


优化失败：卡在了critical point（驻点）


1.局部最小点


2.鞍点


![在这里插入图片描述](../../assets/5a934ebaf6464d9215d998a6.webp)



鞍点的话可解，但是局部最小值不可解，


通过增加维度，使得低维角度的局部最小点   从高维角度看成为了鞍点。


![在这里插入图片描述](../../assets/32ad46b328ea9ee2259facfb.webp)



如果所有的eigen values为正，说明为局部最小


否则为鞍点




### 批次和动量


#### batch


批次：batch


每次取出一部分batch的训练集来代替整体的训练集求梯度。


![在这里插入图片描述](../../assets/2a2d369f7666dbf483826bd4.webp)



一次epoch对比举例


![在这里插入图片描述](../../assets/822c0be60b4f62c368dd0ca5.webp)



由于并行运算，左边不是很长，但是并行有极限。

![在这里插入图片描述](../../assets/5d92c12dd1d4ab7d7dba8cd2.webp)



比较实际一次epoch

![在这里插入图片描述](../../assets/29a3fe81f07757ca5da14596.webp)




但是大的batchsize会带来一个比较差的结果，如下：

![在这里插入图片描述](../../assets/11e7c73c31d57741d74e502f.webp)


一个解释是：小批量可以跳过局部最优点

![在这里插入图片描述](../../assets/f64bebd4c0d31f754b3a8212.webp)




想到的有两点：


1. epoch的batch_size约小则每个batch的分布差异越大，训练的epoch往往是多次的，同时因为shuffle，相当于提高了数据量。

2. batch_size与整体分布具有一定差异时，更容易帮助模型突破鞍点，相对于方向的不稳定，没有梯度才是最致命的。




但是，当设置到train loss在大小batch size相同时，在测试集上的表现，还是小的batch好。

![在这里插入图片描述](../../assets/b16aff92434f06b91025769d.webp)
![在这里插入图片描述](../../assets/4a47cea4d88edd81f4e67bb8.webp)








#### momentum


不止往梯度的反方向移动参数，而是通过上一步的方向加上新的一步的方向的新方向进行移动。
![在这里插入图片描述](../../assets/b4f34c10113e5e210a1b6d7e.webp)




另一种角度，m是考虑过去所有的方向的耦合

![在这里插入图片描述](../../assets/7432b7bdb43c420ce591ea10.webp)






### learning rate


比驻点更麻烦的是，实际上很难达到critical points 附近，而是左右摇摆，如下图

![在这里插入图片描述](../../assets/0610bed0e0a4f3b1988d23be.webp)![在这里插入图片描述](../../assets/c0a5d998c18c63842f04636a.webp)






特制化学习率


![在这里插入图片描述](../../assets/a59db5981c5b37f8af4f6d8c.webp)



学习率也会改变


![在这里插入图片描述](../../assets/f19ea2cee184be4ad5b3ee43.webp)



最终结果：大梯度，学习率小，小梯度，学习率大。
![在这里插入图片描述](../../assets/0a802af885175f4111a4066d.webp)




但是仍不够，我们期待：学习率在同一个参数，同一个方向上，也可以动态的调整。




#### RMS Prop

![在这里插入图片描述](../../assets/dff3344927f20c136dd389ae.webp)




举例：
![在这里插入图片描述](../../assets/671fa773035a52c33eea1326.webp)

#### 杀死比赛的优化方法：Adam


Adam= RMS Prop + Momentum




#### learning rate scheduling


采用Adagrad：




喷的地方是从平滑突然到了陡峭的区域，斜率变大的同时学习率不能及时下降引发的问题


![在这里插入图片描述](../../assets/0287cfea834967a372419262.webp)





##### learning rate decay


随着时间来限制学习率的大小


![在这里插入图片描述](../../assets/62c8b0bc316c65fb9381389a.webp)





##### warm up


学习率先增大，后减小


（hyperparameter)

![在这里插入图片描述](../../assets/6f1b4c50aeb4f63c9d3cdde7.webp)




解释：开始时候，先收集sigma的统计数据，大致了解error surface




#### 总结


m和sigma都考虑了过去所有的gradient。


区别：


momentum主要考虑方向


sigma主要考虑大小


momentus是为了增加历史运动的惯性，RMS是为了缓和步伐的大小，变得更平缓
![在这里插入图片描述](../../assets/9020d462238ca9d68aefbed8.webp)








### 分类

![在这里插入图片描述](../../assets/19e359f9d1e1f37e30ffe57c.webp)




回归和分类比较
![在这里插入图片描述](../../assets/1da2dddcbc36c9cfe352233b.webp)




softmax：归一化。
![在这里插入图片描述](../../assets/49701039acb8c6f2c8b097c0.webp)




当有两个时，直接套用sigmoid函数
![在这里插入图片描述](../../assets/cf36fc79e113224d35a6bbe1.webp)




交叉熵为什么好——极大似然估计。


或者举个例子，如下图，在loss比较大的时候
![在这里插入图片描述](../../assets/1b5cb2c22380d2868b49b8ee.webp)





### use validation set but overfitting

![在这里插入图片描述](../../assets/77a66e6f3b5377ba452a45b0.webp)![在这里插入图片描述](../../assets/aa3a2876198310b6d1efe68c.webp)









### 模型选择


large H表示大模型，它的训练的loss可能和实际的loss差距很大；


相反表示小模型，它的训练的loss和实际的loss差距小，但两者都很大


H太大，理想与现实差距很大，但loss较小；H太小，理想与现实差距小，但loss大。


这个地方可以这样理解，相当于我们希望能在更小范围的H中找到最好的h使得Loss最小。


![在这里插入图片描述](../../assets/6560df40beff26961bfa412b.webp)
![在这里插入图片描述](../../assets/06ed5367c2094914470cc49a.webp)


![在这里插入图片描述](../../assets/15d7879b0ea022152af7d756.webp)
![在这里插入图片描述](../../assets/9a8d210962c76e824d972ad6.webp)![在这里插入图片描述](../../assets/5105a4c034851fd5bd5cc119.webp)![在这里插入图片描述](../../assets/9285df2be7ed3e63d165a997.webp)
![在这里插入图片描述](../../assets/0aeb9c2674fbc669df3a2403.webp)![在这里插入图片描述](../../assets/f1e7a54c1a0e8a113281a7c0.webp)


![在这里插入图片描述](../../assets/1298dfcb764912d407dd5d74.webp)
![在这里插入图片描述](../../assets/9c40f268ec7c501df6b146fa.webp)











deep learning 真正的强项是不容易overfitting


![在这里插入图片描述](../../assets/5f7f938ccebb020bd5defce1.webp)




#### 深度学习比宽度学习好的例子


![在这里插入图片描述](../../assets/b7e553f0080bc19c10aa7941.webp)




![在这里插入图片描述](../../assets/e3f6798a101b6f2b76713e7b.webp)![在这里插入图片描述](../../assets/e39a9fd12242f25f2a70b4d8.webp)





#### deep learning 过程


图中有误，weight为2，即乘以2


> 确实讲错了，老师在课程主页上的PDF课件中做出了修正，第二层以后的weight每一项都要乘2（不包括bias项）
>
> PPT写错了，第一个RELU层的权重是2不是1
>
> 因为这里的relu后应该是y=2f(x)(f(x)>0)，y=0(f(x)<0)图中写错了


![在这里插入图片描述](../../assets/43ef494c091036d612ac8b45.webp)![在这里插入图片描述](../../assets/77d903f955f65d55f49d1088.webp)


![在这里插入图片描述](../../assets/c9befc225fa302e6f68e0b5e.webp)



![在这里插入图片描述](../../assets/da794fbbe36ae175dc615660.webp)










## Convolutional Neural Network


CNN,卷积神经网络


### 图片分类

![在这里插入图片描述](../../assets/90537292b617fbde5d6c7c72.webp)





三维的tensor


长宽和channels（R,G,B）
![在这里插入图片描述](../../assets/b67cd365a316d1cac90c9c30.webp)






#### 简化1 receptive field


不需要fully connected network，一些特别重要的细节只占整个图片的很小一部分。


![在这里插入图片描述](../../assets/aec09fcca0a7adcbcdc236d8.webp)





receptive field：每个neruon只关心自己的感受野即可。


![在这里插入图片描述](../../assets/c4442fb0b6a52e7339e11710.webp)



1. 互相可重叠。

2. 同个范围可以有多个感知野。
![在这里插入图片描述](../../assets/4ceac9c897906658a1e553bd.webp)




通常选择相邻的一块，来找一个pattern




#### 简化1 typical setting


1. 通常会看所有的channels，所以只需要关注长宽，称之为kernel size。


kernel size：一般不会设置太大，如3X3。




2. 每一个receptive field有一组神经元去关注它，如64个。



3. stride: receptive field的移动的量，步幅，往往设为1或2（需要重叠），自己决定的参数。可以上下，左右移动。


需要重叠R:有一个pattern处在两个receptive field的交界上面，则完全没有一个neuron去侦测它，会错过这个pattern。




4.  超出范围：


   > padding：补充超出位置
   >
   > 1.用0填充
   >
   > 2.补整张图片value 的平均
![在这里插入图片描述](../../assets/d21da1a932e433f8403b9ebb.webp)






#### 简化2 parameter sharing


如下图，同样的pattern会出现在不同的位置。比如鸟嘴。
![在这里插入图片描述](../../assets/79ef3d0fda4719e288a6e71c.webp)




共享参数：虽然receptive field不同，但weight完全相同。同样完全由自己决定。


PS1：由于输入不一样，output也不一样。


PS2:不会让两个receptive field 一样的neuron共享参数。


![在这里插入图片描述](../../assets/bcb3d63544b496d25189e4fc.webp)



#### 简化2 typical setting


如下图，每一组的相同颜色的neuron共享参数。


共用同一组参数叫filter。


![在这里插入图片描述](../../assets/60ec8b9faf08f0e7b48c2c08.webp)



 


#### 总结


network弹性逐渐变小。


receptive field + parameter share 即为 convolutional layer。


使用卷积层的神经网络即为CNN。




CNN有比较大的bias，但是是专门为影像设计，所以在这方面做的很好
![在这里插入图片描述](../../assets/3fb6cd720f3717273755637e.webp)






### 另外一种介绍方式

![在这里插入图片描述](../../assets/0e304f20d34667be7ecad313.webp)![在这里插入图片描述](../../assets/27d59c7873affcd93b26be6c.webp)







每个filter和一个receptive field做inner product（内积）


> filter里面的值是经验定义的，要求filter里面的值和为一，也可以定义其他的，如：九个格都设置为九分之一。
>
> filter里的值就是神经网络的权重参数 是要训练得到




每次移动stride，再次相乘。
![在这里插入图片描述](../../assets/0f1377a7e7e30752c2119a5f.webp)






查看最大值，抓取三个1，即为pattern，这就是第一个filter。


![在这里插入图片描述](../../assets/048fe1f72b5f01a4a0883f90.webp)


第二个filter抓取中间为1的情况。


这群数字叫feature map。


![在这里插入图片描述](../../assets/7c4d3e465e4bad271ee74560.webp)



#### 多层convolutional layer

![在这里插入图片描述](../../assets/f261e41d6f49e36e45421d2a.webp)





以第二层为例，当我们看左上角的时候，对应原来的3*3，如下图。


总之第二层3*3，对应原来的5 * 5


![在这里插入图片描述](../../assets/155b7f5255491c8c8169360b.webp)





### 两种的总结


每个filter扫过一张图片，的过程，即为convolution，也就是不同receptive field的neuron的parameter sharing




![在这里插入图片描述](../../assets/0e9a5a0005841542f1ba43ad.webp)![在这里插入图片描述](../../assets/55c2e5f3d72a27a894d4a30d.webp)






### 简化3 pooling 


subsampling:下抽样，如图。


![在这里插入图片描述](../../assets/1afeab65e745d8110b98d162.webp)





pooling：池化


本身没有参数，不是一个layer，也没有要learn的东西。


比较像activation function，是一个operator




max pooling:最大池化


每组里面选一个代表（最大的那个）


不一定要2*2个一组



![在这里插入图片描述](../../assets/c93a3f4d9ec092023ccc8c84.webp)![在这里插入图片描述](../../assets/7a45ddb10628d5b70a1acf31.webp)






如果要找细微的特征，pooling会损害细节。


pooling主要是减少运算量。


![在这里插入图片描述](../../assets/7676dbc6c6da6adda4e8d716.webp)






### 最终模型


flatten:将本来排成矩阵的数据拉直成为变成一个向量。


后序把这个向量丢进fully connected layer中训练。
![在这里插入图片描述](../../assets/7be7884953db9c0eb08be243.webp)






### 应用——阿尔法狗


48 chnanels：这个位置是不是要被叫吃，是不是有相同颜色的子等。
![在这里插入图片描述](../../assets/58e0205d85faf2368d4d4366.webp)







意味着围棋和影像有共同的特性
![在这里插入图片描述](../../assets/7114e0d2eee2d33a1c010d6e.webp)






### 缺点


CNN不能处理影像放大缩小旋转的问题。


PS：pooling是对已经被filter处理过后的数据进行缩小化的，这里说的是原图片输入有缩小和放大
![在这里插入图片描述](../../assets/ce4e098508aeb5d9c0d0476e.webp)






## self-attention


### 一系列向量的输入


![在这里插入图片描述](../../assets/08ccdc8b0c2c7afc5b41d676.webp)



one-hot encoding和word embedding


one-hot encoding 比较难确定两个向量之间的关系
![在这里插入图片描述](../../assets/481cecd9443fe51f0b8e8e96.webp)






声音信号，每25ms看成一个向量（frame）
![在这里插入图片描述](../../assets/2d0ecc8441443b021944dd3b.webp)



图、分子等
![在这里插入图片描述](../../assets/659377d28622f61342143336.webp)






1. 输入和输出长度相同的例子：


比如POS  tagging(词性标注)等。 
![在这里插入图片描述](../../assets/f9d494f1f5f8bd4513c4bf63.webp)






2 . 整个句子只需要一个输出


![在这里插入图片描述](../../assets/e820c8fad2641d0fcb362bc4.webp)




3. 不知道输出多少，机器自己决定输出


![在这里插入图片描述](../../assets/71d6557553fc4886be7f6e7d.webp)





### input = output(length)


先看第一种类型，input = output


不好看整个句子，因为句子长度不确定，而且太长。
![在这里插入图片描述](../../assets/5c94293488f216c1465de54c.webp)





加一个self-attention的机制，它考虑整个sequence的咨询。


self- attention可以叠加多次，如下图，FC指 fully connected network。


self- attention处理整个句子的咨询，FC关注某一个位置的咨询。
![在这里插入图片描述](../../assets/7146df8e23d44373f44427b3.webp)






详细如下图，每一个都考虑所有输入的情况。


![在这里插入图片描述](../../assets/a7b9e2c51716c0e45678d19a.webp)





具体例子来说，需要根据a1找到句子中和a1相关的向量，即找到需要决定a1输出的class或者regression的数值 所需要的咨询。


用一个符号alpha来表示和a1的相关性。


https://blog.csdn.net/Zosse/article/details/124838923





