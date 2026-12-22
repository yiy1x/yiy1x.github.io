---
slug: lc-437-path-sum-iii
title: LeetCode 437. 路径总和 III
titleEn: LeetCode 437. Path Sum III
date: 2025-10-24
summary: 双重 DFS 与前缀和解法的思路、代码和参考资料。
summaryEn: Notes, code, and references comparing double DFS and prefix-sum approaches.
sourceLabel: 原载于 CSDN
sourceLabelEn: Originally on CSDN
sourceUrl: https://blog.csdn.net/weixin_49119476/article/details/153829685
featured: false
---


![在这里插入图片描述](../../assets/1e3df88f26849d99e097b0f4.webp)


原文链接：[点我跳转](https://leetcode.cn/problems/path-sum-iii)


## 初始思路

由于路径方向自顶向下，很自然的联想到DFS遍历的方法。考虑在DFS遍历时，处理**从当前节点开始的子路径**，当子路径的和等于targetSum时满足要求。


因此，在DFS遍历时，我们在处理当前节点时**再进行内部的递归遍历**，来计算由当前节点开始的子路径，并最终得到结果。

```cpp
class Solution {
public:
    int pathSum(TreeNode* root, int targetSum) {
        this->targetSum = targetSum;
        res =0;
        dfs(root);
        return res;
    }
    void dfs(TreeNode* cur)
    {
        if(cur==NULL) return;
        recur(cur,cur->val);
        dfs(cur->left);
        dfs(cur->right);
    }

    void recur(TreeNode* cur,long long sum)
    {
        if(sum==targetSum) res++;
        if(cur->left!=NULL)
            recur(cur->left,sum+cur->left->val);
        if(cur->right!=NULL)
            recur(cur->right,sum+cur->right->val);
    }
private:
    int targetSum;
    int res;
};
```


## 改进思路

初始解法是自顶向下的，即考虑当前节点开始的向下的子树，当前节点的recur遍历和DFS遍历本质是完全相同的子树。那么我们能否考虑自底向上的思路，即以**当前节点结束**的路径？


我们发现对于二叉树的每一个路径来说，相当于一个求取当前路径上和为targetSum的子路径。如果将路径看做数组，可以等效为[560. 和为 K 的子数组](https://leetcode.cn/problems/subarray-sum-equals-k)。即对于一个数组，求取和为k的子数组。而**对于子数组类型的问题，显然可以利用前缀和的方法进行优化**。


由此转化成了这样的一个问题：遍历树到当前节点$j$时，以该节点为结尾的节点（前缀和数组右端点）往上的路径中，有多少节点的值为$s[j]-target$（前缀和数组左端点）。


```cpp
class Solution {
public:
    int pathSum(TreeNode* root, int targetSum) {
        res=0;this->targetSum = targetSum;
        dict[0] =1;//在一个数值序列（前缀和数组 P）中，寻找 P[j] - P[i] = k。但同时，也要考虑 P[j] = k 的情况，P[j] = k 这个情况可以被统一到 P[j] - 0 = k 这个范式里
        dfs(root,0);
        return res;
    }

    void dfs(TreeNode* cur,long long sum)//sum相当于前缀和数组
    {
        if(cur==NULL) return;
        //修改当前前缀和
        sum+=cur->val;
        if(dict.count(sum-targetSum))
            res+=dict[sum-targetSum];
        dict[sum]++;//当前值的数量加一
        dfs(cur->left,sum);
        dfs(cur->right,sum);
        dict[sum]--;//递归恢复现场
    }


private:
    unordered_map<long long,int> dict;//记录路径和的个数，前缀和，求s[j]-targetSum=s[i]的个数(dict[s[i]]表示值为i的数量)
    int res;
    int targetSum;
};
```



## 参考文献

[灵神和为 K 的子数组题解](https://leetcode.cn/problems/subarray-sum-equals-k/solutions/2781031)
[灵神路径总和 III 题解](https://leetcode.cn/problems/path-sum-iii/solutions/2784856)

