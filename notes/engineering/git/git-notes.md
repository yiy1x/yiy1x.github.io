---
slug: git-notes
title: Git 学习笔记
titleEn: Git Study Notes
date: 2024-12-27
summary: 廖雪峰 Git 教程学习笔记，包含命令、操作过程与原始截图。
summaryEn: Study notes from Liao Xuefeng's Git tutorial with commands, workflows, and screenshots.
sourceLabel: 原载于 CSDN
sourceLabelEn: Originally on CSDN
sourceUrl: https://blog.csdn.net/weixin_49119476/article/details/144770317
featured: false
---
# 廖雪峰git笔记


## 写在前面


看完廖雪峰的git教程后，一周后发现完全不记得看了啥了。。所以写一篇《Git笔记》来记录常用的git命令。


参考教程：[廖雪峰git教程](https://liaoxuefeng.com/books/git/what-is-git/svn-vs-git/index.html)


## 创建版本库


### git init


 初始化一个git库。会多出一个.git的目录，该目录是git用于跟踪管理版本库。


```
git init
```


![image-20241225104340345](../../assets/4767b85f613c6a72cb74df5e.png)


### git add


将文件添加到库中（实际上是存储在暂存区）。


```
git add <filename>
```


![image-20241225104802064](../../assets/94058e7d56e4e420ba715871.png)


### git commit


把文件提交到仓库。-m后面输入的是本次提交的说明，用于解释此次修改的内容（给人看）。


```
git commit -m <message>
```


![image-20241225105015639](../../assets/c4c9adea1dbc71689d979e7b.png)




`commit`可以一次提交很多文件，所以可以多次`add`不同的文件。


```
git add file1.txt
git add file2.txt file3.txt
git commit -m "add 3 files."
```


用`git add`命令后，在工作区的修改被放入暂存区，准备提交。`git commit`负责把暂存区的修改提交。


### git status/diff


git status用于掌握仓库当前的状态。


```
git status
```


假如修改readme.txt后，我们利用git status可以查看状态。


![image-20241225105712658](../../assets/6f27f4dacd2d3fb5005e20a1.png)


git diff可以查看具体修改哪些内容。


```
git diff
```


![image-20241225105839953](../../assets/29b21e7a498223d6fa59d47b.png)


用git add添加后，再用git status查看状态，可以看到，将要被提交的修改包括`readme.txt`。


![image-20241225110002739](../../assets/8b0fa4203d41585ff1977287.png)


commit并查看状态。


![image-20241225110153909](../../assets/d9cceff0820421570897fb43.png)


查看工作区和版本库里面最新版本的区别。


```
git diff HEAD -- <filename>
```




## git内容管理


### 版本回退


#### git log


`git log`命令显示从最近到最远的提交日志。


```
git log
```


![image-20241225110654321](../../assets/5ea989aaec9c400ef125a51a.png)


可以加上`--pretty=oneline`参数


```
git log --pretty=oneline
```


![image-20241225110807650](../../assets/b344559b6d0f2d6f6e047a43.png)


#### git reset


用于版本回退。在git里面，表示版本方法如下：


> HEAD：当前版本
>
> HEAD^：上一个版本
>
> HEAD^^：上上一个版本
>
> HEAD~100：上一百个版本


`--hard`会回退到上个版本的已提交状态，`--soft`会回退到上个版本的未提交状态，`--mixed`会回退到上个版本已添加但未提交的状态。


```
git reset --hard HEAD^
```


![image-20241225111325563](../../assets/5fdded2376c379705827a332.png)


#### git reflog


记录每一次命令，方便版本回退和版本更新。


```
git reflog
```


![image-20241225111614086](../../assets/06e618f15e06686b25ec51cb.png)


输入版本号前几位可以回到对应版本。


![image-20241225111645008](../../assets/af8b6343045596c09f8a8fa4.png)


### 撤销修改（git restore)


用于撤销修改


```
git restore <file>
```


假如没有add到暂存区


![image-20241225112710734](../../assets/05d36e1f84ca211adcf77aa4.png)


假如add到暂存区，下面指令会回到add之前


```
git restore --staged <file>
```


![image-20241225113033193](../../assets/54b6eb86984241b81046e22f.png)


如果commit了，采用版本回退。


### 删除文件(git rm)


如下，假如add（并commit）一个文件，名为t.txt，但是不小心把它删了。可以通过git rm/add删除。


![image-20241225114031953](../../assets/47451dceaff867350c8a68e5.png)


## 远程仓库


### 添加到远程库


在github创建仓库后，直接根据github上的SSH链接完成添加。添加后，远程库的名字就是`origin`，这是Git默认的叫法，也可以改成别的，但是`origin`这个名字一看就知道是远程库。


```
git remote add origin git@github.com:xxx/xxx.git
```


把本地库的内容推送到远程，用`git push`命令，实际上是把当前分支`master`推送到远程。由于远程库是空的，我们第一次推送`master`分支时，加上了`-u`参数，Git不但会把本地的`master`分支内容推送的远程新的`master`分支，还会把本地的`master`分支和远程的`master`分支关联起来，在以后的推送或者拉取时就可以简化命令。


```
git push -u origin master
```


![image-20241225134137736](../../assets/e06e8bc58fd2329fa6e1679a.png)


后续使用下列命令即可完成推送。


```
git push origin master
```


![image-20241225135050678](../../assets/48ad408b01267ba87c8a12c6.png)


### 解除本地和远程的的绑定


解除了本地和远程的绑定关系，并不是物理上删除了远程库。远程库本身并没有任何改动。要真正删除远程库，需要登录到GitHub，在后台页面找到删除按钮再删除。


查看远程库信息


```
git remote -v
```


删除远程库


```
git remote rm origin
```




### 从远程库clone


直接用git clone即可。


当你从远程仓库克隆时，实际上Git自动把本地的`master`分支和远程的`master`分支对应起来了，并且，远程仓库的默认名称是`origin`


## 分支管理


实际上，分支管理就是增加了一个指针来指向不同版本的checkpoint，创建就是新建一个指针，合并就是把指针位置指向同一个版本。


### 创建与合并分支


创建并切换分支：


```
git checkout -b <分支名>
或者
git switch -c <分支名>
```


`git checkout`命令加上`-b`参数表示创建并切换，相当于以下两条命令：


```
git branch <分支名>
git checkout <分支名> || git switch  <分支名> 
```


`git branch`命令会列出所有分支，当前分支前面会标一个`*`号。


```
git branch
```


![image-20241225153355458](../../assets/0946a9a25a0c5bae1e96bd57.png)


我们现在已经位于branch中，现在我们对readme进行修改并提交，切换回`master`分支后，再查看`readme.txt`文件，发现刚才添加的内容不见了！因为那个提交是在`dev`分支上，而`master`分支此刻的提交点并没有变。


![image-20241225153520431](../../assets/4876c171fb9b48dd24830b74.webp)


![image-20241225154010128](../../assets/337eed3f1fceb7f1bd5433ae.png)


![image-20241225154109926](../../assets/621d90085e7b32134c0b07b4.png)


`git merge`命令用于合并指定分支到当前分支。合并后，再查看`readme.txt`的内容，就可以看到，和`dev`分支的最新提交是完全一样的。


```
git merge <分支名>
```


![image-20241225154615614](../../assets/18b6b4e492c98d3dce6d8a2b.png)


删除分支


```
git branch -d <分支名>
```


注意不能删除当前所在的分支。
![image-20241225154838312](../../assets/55d7242192a7b184b8934617.png)


### 解决冲突


现在`master`分支和`feature1`分支各自都分别有新的提交，比如都修改了readme.txt，此时merge会出现冲突。


![image-20241225155621168](../../assets/a3e2e9b687cdd42e9eb81324.webp)


![image-20241225160205909](../../assets/709f2c4830d5d7c4847507fc.png)


查看readme。注意，Git用`<<<<<<<`，`=======`，`>>>>>>>`标记出不同分支的内容。


![image-20241225160308422](../../assets/cd0d036a9db641e98193b1ee.png)


修改readme后进行提交，其所示如下图：


![image-20241225160520598](../../assets/9934fd720b786471795d0e16.webp)


![image-20241225160633374](../../assets/14cf11674b3ceb85ea9112d2.png)


可以用git log查看分支合并的情况


![image-20241225160818294](../../assets/c57322516c6062ed5fe42488.png)


### 分支管理策略


合并分支时，如果可能，Git会用`Fast forward`模式，但这种模式下，删除分支后，会丢掉分支信息。


如果要强制禁用`Fast forward`模式，Git就会在merge时生成一个新的commit，这样，从分支历史上就可以看出分支信息。


`--no-ff`方式的`git merge`


```
git merge --no-ff -m <message> <分支名>
```


不使用`Fast forward`模式，merge后如下图所示。


![image-20241225175419106](../../assets/861eaae13f0af5c6556b4b78.webp)


![image-20241225175140388](../../assets/f01e53952215209ea05375e2.png)


![image-20241225175352243](../../assets/5669469d2e266c1ab0997d0d.png)


如果不用--no-ff参数，结构如下


![image-20241225175804641](../../assets/595cb811806599cb9b7e8504.png)


![image-20241225175947243](../../assets/7aea7433383d1fe6290dabad.webp)


### Bug分支


这部分**主要在于理解Bug分支是干什么用的**，或者说git stash有什么作用。


参考[CSDN文章链接](https://blog.csdn.net/ForMyQianDuan/article/details/78750434)，可以知道为什么需要有git stash的功能。简单来说，假设你正在开发一个功能（在分支 `feature` 上），写了一部分代码，但突然需要修复生产环境中的 Bug（在分支 `master` 上），如果直接切换到 `master` 分支，可能会出现冲突或覆盖未提交的更改。


现在假设我们在dev分支上进行了修改，如下：


![image-20241225195150946](../../assets/319cbf6a5b3b9c14483b28ea.png)


![image-20241225195205866](../../assets/48dad9c4fc10e772b68722ec.png)


现在我们回到master分支，我们会发现readme.txt在分支下已经被dev分支所修改。现在假如dev分支修改未完成无法跑通，那么我们就很难修改原有master分支的bug了。


![image-20241225195837412](../../assets/3769899edf591a176177afa4.png)


所以我们才需要用git stash，来记录我们在分支dev下的修改。


```
git stash
```


![image-20241225200108981](../../assets/3b7f4e28a7e976b61ba99840.png)


这个时候我们回到master分支，可以看到，这个时候的readme.txt还是master的readme，从而我们可以完美的修复bug了。


![image-20241225200210492](../../assets/f3870a550c3a32a11c65c5c5.png)


修改bug，合并，更新master。


![image-20241225200704580](../../assets/ae88c9a03e7f63d7b58a8db9.png)


![image-20241225201004490](../../assets/25aca391ce7e8bc85549fa6e.png)


可以用git stash list查看存储的工作环境


```
git stash list
```


![image-20241225201134412](../../assets/a461e4fbe59dc94ebc28de07.png)


需要恢复一下，有两个办法：


> 一是用`git stash apply`恢复，但是恢复后，`stash`内容并不删除，你需要用`git stash drop`来删除；
>
> 另一种方式是用`git stash pop`，恢复的同时把`stash`内容也删了。


例子如下，可以看到，**我们恢复了dev的环境，但是这个时候并没有修改master修改后的bug**


![image-20241225201303379](../../assets/9ae6aaab3ea4bbcca6b6c074.png)


PS：可以多次`stash`，恢复的时候，先用`git stash list`查看，然后恢复指定的`stash`，用命令


```
git stash apply stash@{0}
```


同样的bug，要在`dev`上修复，我们只需要把`cb37b5d solve but_1`这个提交所做的修改“复制”到`dev`分支。注意：我们只想复制`cb37b5d solve but_1`这个提交所做的修改，并不是把整个`master`分支merge过来。


![image-20241225201727348](../../assets/b6332b33e31007e8ac569bfc.webp)


Git专门提供了一个`cherry-pick`命令，让我们能复制一个特定的提交到当前分支


```
git cherry-pick cb37b5d
```


这个时候报错了，因为工作目录中存在未提交的更改，而这些更改与目标提交 (`cb37b5d`) 的应用存在冲突，因此 `git cherry-pick` 操作无法继续。


![image-20241225202422049](../../assets/20c986ca06dcb4ff3be58c40.png)


为此，我们需要再用git stash存储当前环境，然后先用git cherry-pick，再stash pop。如下所示，可以看到我们成功恢复了环境，并且修改了之前master出现的bug。


![image-20241225202613659](../../assets/a6ecec3c0db6e2b8c0d493cf.png)


### Feature分支


理解性问题，参考[廖雪峰Feature分支教程](https://liaoxuefeng.com/books/git/branch/feature/index.html)


> 添加一个新功能时，你肯定不希望因为一些实验性质的代码，把主分支搞乱了，所以，每添加一个新功能，最好新建一个feature分支，在上面开发，但是由于一些原因你需要删除feature分支


可以用下列命令来强制删除没有merge的分支。


```
git branch -D <分支名>
```


### 多人协作


#### 推送分支（git push）


推送分支，就是把该分支上的所有本地提交推送到远程库。推送时，要指定本地分支，这样，Git就会把该分支推送到远程库对应的远程分支上。


```
git push origin <分支名>
```


> 并不是一定要把本地分支往远程推送，那么，哪些分支需要推送，哪些不需要呢？
>
> - `master`分支是主分支，因此要时刻与远程同步；
> - `dev`分支是开发分支，团队所有成员都需要在上面工作，所以也需要与远程同步；
> - bug分支只用于在本地修复bug，就没必要推到远程了，除非老板要看看你每周到底修复了几个bug；
> - feature分支是否推到远程，取决于你是否和你的小伙伴合作在上面开发。


![image-20241226203700337](../../assets/7b2ddda7693a8527a5709efc.png)


![image-20241226203610791](../../assets/e9c9b72d6f8e1ca0299dc7d8.png)


我们尝试push dev分支，可以发现在没有dev分支时无法push。


![image-20241226204026736](../../assets/8797e29b67389b072f888977.png)


但是有dev分支后，即使切换到master分支也可以提交dev分支。


![image-20241226204245571](../../assets/c03965014777ed9315f10f9f.png)


![image-20241226204338568](../../assets/07e9daca71a90117299a634b.webp)


#### 抓取分支


现在假如有合作者，她尝试将其git clone到本地修改（注意，此时她只能看到本地的`master`分支）。


![image-20241226205136395](../../assets/9887e496cff89efbe279bc22.png)


要在`dev`分支上开发，就必须创建远程`origin`的`dev`分支到本地，于是她用这个命令创建本地`dev`分支：


```
git switch -c dev origin/dev
```


![image-20241226205315740](../../assets/8657abe70598808d89deda7f.png)


现在假如合作者已经向`origin/dev`分支推送了她的提交，而碰巧你也对同样的文件作了修改，并试图推送，会出现报错：


![image-20241226205807852](../../assets/3324e91a264ccbab891349e2.png)


这时候需要先用`git pull`把最新的提交从`origin/dev`抓下来，然后，在本地合并，解决冲突，再推送。


![image-20241226211353815](../../assets/e91125b79af36081e5055081.png)


如果失败的话，需要先完成本地和github的链接。参考下图。


![image-20241226211504489](../../assets/67d60325e69e4fbdad43537b.png)


再尝试git pull，可以看到，`git pull`成功，但是合并有冲突，需要手动解决，解决的方法和分支管理中的解决冲突完全一样。


![image-20241226211606619](../../assets/01cc100d26f73448bd5a1ff7.png)


由于已经merge过，我们直接查看冲突文件，发现是env.txt冲突。


![image-20241226212012334](../../assets/9eef478067078ebb62fe5f23.png)


用cat查看内容，然后修改，提交。


![image-20241226212429219](../../assets/03a645a0079c468b318e3119.png)


最后将我们修改后的env.txt上传到GitHub即可。


![image-20241226212506338](../../assets/1b33a5966141628270e5e58c.png)


![image-20241226212538073](../../assets/0d09b2a8750e8a70e52067ac.webp)


> 因此，多人协作的工作模式通常是这样：
>
> 1. 首先，可以尝试用`git push origin <branch-name>`推送自己的修改；
> 2. 如果推送失败，则因为远程分支比你的本地更新，需要先用`git pull`试图合并；
> 3. 如果合并有冲突，则解决冲突，并在本地提交；
> 4. 没有冲突或者解决掉冲突后，再用`git push origin <branch-name>`推送就能成功！
>
> 如果`git pull`提示`no tracking information`，则说明本地分支和远程分支的链接关系没有创建，用命令`git branch --set-upstream-to <branch-name> origin/<branch-name>`。


#### 小结


- 查看远程库信息，使用`git remote -v`；
- 本地新建的分支如果不推送到远程，对其他人就是不可见的；
- 从本地推送分支，使用`git push origin branch-name`，如果推送失败，先用`git pull`抓取远程的新提交；
- 在本地创建和远程分支对应的分支，使用`git switch -c branch-name origin/branch-name`，本地和远程分支的名称最好一致；
- 建立本地分支和远程分支的关联，使用`git branch --set-upstream branch-name origin/branch-name`；
- 从远程抓取分支，使用`git pull`，如果有冲突，要先处理冲突。


### git rebase


同样是理解性问题，主要是美观性。`git log --graph --pretty=oneline --abbrev-commit`在多人协作的情况下，很容易出现非常多的分支情况，利用`git rebase`原本分叉的提交现在变成一条直线了。


过程参考[廖雪峰rebase教程](https://liaoxuefeng.com/books/git/branch/rebase/index.html)


## 标签管理


### 创建标签


> 发布一个版本时，我们通常先在版本库中打一个标签（tag），这样，就唯一确定了打标签时刻的版本。将来无论什么时候，取某个标签的版本，就是把那个打标签的时刻的历史版本取出来。所以，标签也是版本库的一个快照。


标签tag，其实是指向commit的指针，用于标注commit，相当于commit的别名。**注意，标签总是和某个commit挂钩。如果这个commit既出现在master分支，又出现在dev分支，那么在这两个分支上都可以看到这个标签。**


命令`git tag <name>`就可以打一个新标签。


```
git tag <name>
```


命令`git tag`查看所有标签。


```
git tag
```


![image-20241227143839747](../../assets/4ba408f46e2f1e81ddf3e5eb.png)


命令`git tag <name> <版本号>`可以给对应版本打标签。


```
git tag <name> <版本号>
```


![image-20241227144214349](../../assets/2688724b1fc3729e35670f6f.png)


可以用`git show <tagname>`查看标签信息。


```
git show <tagname>
```


![image-20241227144550828](../../assets/1d511ba21ca0ac9ea327deb4.png)


可以创建带有说明的标签，用`-a`指定标签名，`-m`指定说明文字


```
git tag -a <tagname> -m "this tag is..." <版本号>
```


![image-20241227145014681](../../assets/1bbeca89c5e67b43ef4c1d75.png)


### 操作标签


删除标签，由于刚刚创建的标签都只存储在本地，不会自动推送到远程。所以，打错的标签可以在本地安全删除。


```
git tag -d <tagname>
```


![image-20241227151136107](../../assets/feac554e677fd8f946a2bc91.png)


要推送某个标签到远程，使用命令`git push origin <tagname>`


```
git push origin <tagname>
```


一次性推送全部尚未推送到远程的本地标签


```
git push origin --tags
```


![image-20241227151616444](../../assets/c99badf0254d2604f14f06df.png)


![image-20241227151827991](../../assets/1d352c5eecee1536db2a13bb.webp)


删除已经推送的远程标签，需要先从本地删除，再从远程删除。从远程删除的格式如下所示：


```
git push origin :refs/tags/<tagname>
```


![image-20241227151934394](../../assets/91221c1beb814c883aee2c43.png)


![image-20241227151956847](../../assets/370af321b6b56e356902607a.webp)

