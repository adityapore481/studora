def linear_search(arr,x):
    n=len(arr)
    for i in range(0,n):
        if (arr[i]==x):
            return i
    return -1
if __name__=="__main__":
    arr=[2,3,4,10,50]
    x=50
    result=linear_search(arr,x)
    if (result==-1):
        print(f"Element is not found in array.")
    else:
        print(f"Element is found in array at index",result)